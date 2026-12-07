import { randomUUID } from "node:crypto";
import { bookingDatabase, type BookingQuote } from "./database";
import {
  squareInvoice,
  squareRequest,
  type InvoiceSettings,
  type SquareInvoice,
} from "./square";

type InvoiceJob = {
  stay_id: string;
  guest_email: string;
  check_in: string;
  check_out: string;
  due_date: string;
  hold_until: Date;
  quote: BookingQuote;
  customer_id: string | null;
  order_id: string | null;
  invoice_id: string | null;
  attempts: number;
};

export async function processInvoiceJob(
  settings: InvoiceSettings,
  stayId?: string,
) {
  const sql = bookingDatabase();
  const lease = randomUUID();
  const [job] = await sql<InvoiceJob[]>`
    with next_job as (
      select j.stay_id
      from cabinly.invoice_jobs j
      join cabinly.stays s on s.id = j.stay_id
      where j.provider_environment = ${settings.mode}
        and j.finished_at is null and not j.needs_review
        and j.run_after <= now()
        and (j.lease_until is null or j.lease_until <= now())
        and s.status = 'held'
        and (${stayId ?? null}::uuid is null or j.stay_id = ${stayId ?? null}::uuid)
      order by j.run_after, j.stay_id
      for update of j skip locked limit 1
    )
    update cabinly.invoice_jobs j
    set lease_token = ${lease}, lease_until = now() + interval '2 minutes',
        attempts = j.attempts + 1
    from next_job, cabinly.stays s
    where j.stay_id = next_job.stay_id and s.id = j.stay_id
    returning j.*, s.guest_email, s.check_in::text, s.check_out::text,
      to_char(s.hold_until at time zone 'America/New_York', 'YYYY-MM-DD') as due_date,
      s.hold_until, s.quote
  `;
  if (!job) return false;

  const id = job.stay_id;

  async function finish(result: "release" | "paid" | "review") {
    await sql.begin(async (transaction) => {
      const [updated] = await transaction`
        update cabinly.invoice_jobs
        set finished_at = case when ${result} <> 'review' then now() end,
            needs_review = ${result === "review"},
            payment_verified_at = case when ${result} = 'paid' then now() end,
            lease_token = null, lease_until = null
        where stay_id = ${id} and lease_token = ${lease}
        returning stay_id
      `;
      if (updated && result === "release") {
        await transaction`update cabinly.stays set status = 'released'
          where id = ${id} and status = 'held'`;
      }
    });
  }

  async function reconcileExpired() {
    if (!job.invoice_id) return finish("release");

    const { invoice } = await squareInvoice(settings, job.invoice_id);
    const path = "/invoices/" + encodeURIComponent(invoice.id);

    if (invoice.status === "PAID") return finish("paid");
    if (invoice.status === "CANCELED") return finish("release");
    if (invoice.status === "DRAFT") {
      await squareRequest(
        settings,
        path + "?version=" + invoice.version,
        undefined,
        "DELETE",
      );
      return finish("release");
    }
    if (invoice.status === "UNPAID" || invoice.status === "SCHEDULED") {
      const result = await squareRequest<{ invoice: SquareInvoice }>(
        settings,
        path + "/cancel",
        { version: invoice.version },
      );
      if (result.invoice.status === "CANCELED") return finish("release");
    }
    // Payment pending, a partial payment, or an unknown outcome requires review.
    await finish("review");
  }

  async function saveCheckpoint(
    column: "customer_id" | "order_id" | "invoice_id",
    value: string,
  ) {
    if (!value) throw new Error("Square response is missing an identifier.");
    const [updated] = await sql`
      update cabinly.invoice_jobs set ${sql(column)} = ${value}
      where stay_id = ${id} and lease_token = ${lease}
      returning stay_id
    `;
    if (!updated)
      throw new Error("This invoice job lease is no longer active.");
  }

  try {
    if (new Date(job.hold_until).getTime() <= Date.now()) {
      await reconcileExpired();
      return true;
    }

    let customerId = job.customer_id;
    if (!customerId) {
      const { customer } = await squareRequest<{ customer: { id: string } }>(
        settings,
        "/customers",
        { idempotency_key: id + "-customer", email_address: job.guest_email },
      );
      customerId = customer.id;
      await saveCheckpoint("customer_id", customerId);
    }

    let orderId = job.order_id;
    if (!orderId) {
      const { quote } = job;
      const items = [
        {
          name: `Bumbly accommodation · ${quote.nights} nights`,
          amount: quote.accommodation,
        },
        { name: "Cleaning", amount: quote.cleaning },
        ...quote.taxes.map((tax) => ({ name: tax.label, amount: tax.cents })),
      ];
      const { order } = await squareRequest<{
        order: {
          id: string;
          total_money: { amount: number; currency: string };
        };
      }>(settings, "/orders", {
        idempotency_key: id + "-order",
        order: {
          location_id: settings.locationId,
          reference_id: id,
          customer_id: customerId,
          line_items: items
            .filter((item) => item.amount > 0)
            .map((item) => ({
              name: item.name,
              quantity: "1",
              base_price_money: { amount: item.amount, currency: "USD" },
            })),
        },
      });
      if (
        order.total_money.amount !== quote.total ||
        order.total_money.currency !== "USD"
      ) {
        await finish("review");
        return true;
      }
      orderId = order.id;
      await saveCheckpoint("order_id", orderId);
    }

    let invoice: SquareInvoice;
    if (job.invoice_id) {
      ({ invoice } = await squareInvoice(settings, job.invoice_id));
    } else {
      ({ invoice } = await squareRequest<{ invoice: SquareInvoice }>(
        settings,
        "/invoices",
        {
          idempotency_key: id + "-invoice",
          invoice: {
            location_id: settings.locationId,
            order_id: orderId,
            primary_recipient: { customer_id: customerId },
            delivery_method: "EMAIL",
            payment_requests: [
              {
                request_type: "BALANCE",
                due_date: job.due_date,
                tipping_enabled: false,
              },
            ],
            accepted_payment_methods: { card: true },
            store_payment_method_enabled: false,
            title: `Bumbly · ${job.check_in} to ${job.check_out}`,
            description:
              "Payment does not confirm your reservation. Cabinly sends confirmation separately after verifying payment.",
          },
        },
      ));
      await saveCheckpoint("invoice_id", invoice.id);
    }

    if (invoice.status === "DRAFT") {
      const [active] = await sql`
        select j.stay_id from cabinly.invoice_jobs j
        join cabinly.stays s on s.id = j.stay_id
        where j.stay_id = ${id} and j.lease_token = ${lease}
          and j.lease_until > now() and s.hold_until > now() and s.status = 'held'
      `;
      if (!active)
        throw new Error("The stay is no longer eligible for invoicing.");
      ({ invoice } = await squareRequest<{ invoice: SquareInvoice }>(
        settings,
        "/invoices/" + encodeURIComponent(invoice.id) + "/publish",
        { version: invoice.version, idempotency_key: id + "-publish" },
      ));
    }

    if (invoice.status === "PAID") {
      await finish("paid");
    } else if (
      ["UNPAID", "SCHEDULED", "PAYMENT_PENDING", "PARTIALLY_PAID"].includes(
        invoice.status,
      )
    ) {
      await sql`
        update cabinly.invoice_jobs j
        set published_at = coalesce(j.published_at, now()), run_after = s.hold_until,
            lease_until = null, lease_token = null, attempts = 0
        from cabinly.stays s
        where j.stay_id = ${id} and s.id = j.stay_id and j.lease_token = ${lease}
      `;
    } else {
      await finish("review");
    }
  } catch {
    await sql`
      update cabinly.invoice_jobs
      set lease_until = null, lease_token = null,
          run_after = now() + least(attempts, 5) * interval '1 minute',
          needs_review = attempts >= 5
      where stay_id = ${id} and lease_token = ${lease}
    `;
  }
  return true;
}
