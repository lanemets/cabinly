import { POST as submitBooking } from "@/app/api/bookings/route";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  bookingDatabase,
  databaseCalendar,
  holdStay,
  type BookingQuote,
} from "@/lib/booking/database";
import { processInvoiceJob } from "@/lib/booking/invoice-worker";
import { bookingRequestConfig } from "@/lib/booking/config";
import { processInvoiceVoidJobs } from "@/lib/booking/invoice-void-worker";
import {
  confirmReservation,
  deleteReservation,
} from "@/lib/booking/reservations";

const url = process.env.CABINLY_TEST_DATABASE_URL;
const quote: BookingQuote = {
  nights: 2,
  accommodation: 50000,
  cleaning: 3000,
  taxes: [
    { label: "Maryland sales and use tax", basisPoints: 600, cents: 3180 },
    {
      label: "Garrett County accommodation tax",
      basisPoints: 800,
      cents: 4240,
    },
  ],
  total: 60420,
  availability: "unverified",
};
const settings = {
  mode: "sandbox",
  accessToken: "test",
  locationId: "test",
} as const;

function request(
  propertyId: string,
  checkIn = "2027-05-14",
  checkOut = "2027-05-16",
) {
  return {
    id: randomUUID(),
    propertyId,
    dates: { checkIn, checkOut },
    email: "guest@example.com",
    quote,
    mode: "sandbox" as const,
  };
}

describe.skipIf(!url)("booking against disposable PostgreSQL", () => {
  beforeAll(async () => {
    const target = new URL(url!);
    if (
      !["127.0.0.1", "localhost", "[::1]"].includes(target.hostname) ||
      !/^\/cabinly_test(?:_[a-z0-9_]+)?$/.test(target.pathname)
    ) {
      throw new Error("Use a disposable, loopback cabinly_test database.");
    }
    vi.stubEnv("CABINLY_DATABASE_URL", url);
    await bookingDatabase().unsafe(
      await readFile("supabase/migrations/20261207000000_booking.sql", "utf8"),
    );
    await bookingDatabase().unsafe(
      await readFile(
        "supabase/migrations/20261207010000_reservation_deletion.sql",
        "utf8",
      ),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  afterAll(async () => {
    if (process.env.CABINLY_DATABASE_URL === url && url)
      await bookingDatabase().end();
    vi.unstubAllEnvs();
  });

  it("commits one hold and one invoice job for concurrent overlapping requests", async () => {
    const left = request("overlap");
    const right = request("overlap");
    const results = await Promise.allSettled([holdStay(left), holdStay(right)]);
    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1);
    expect(
      results.find((result) => result.status === "rejected"),
    ).toMatchObject({
      reason: { code: "23P01" },
    });
    const winner = results[0].status === "fulfilled" ? left : right;
    await expect(holdStay(winner)).resolves.toBe(true);
    const sql = bookingDatabase();
    const jobs = await sql`select j.stay_id from cabinly.invoice_jobs j
      join cabinly.stays s on s.id = j.stay_id where s.property_id = 'overlap'`;
    expect(jobs).toEqual([{ stay_id: winner.id }]);
    await expect(
      holdStay(request("overlap", "2027-05-16", "2027-05-18")),
    ).resolves.toBe(true);
  });

  it("parks invoice jobs unless automatic invoicing is enabled", async () => {
    const invite = "local-test-booking-invitation";
    vi.stubEnv("CABINLY_BOOKING_INVITE", invite);
    vi.stubEnv("CABINLY_SQUARE_INVOICE_ENV", "sandbox");
    vi.stubEnv("CABINLY_INVOICING_ENABLED", undefined);
    vi.stubEnv("SQUARE_SANDBOX_ACCESS_TOKEN", "test-token");
    vi.stubEnv("SQUARE_SANDBOX_LOCATION_ID", "test-location");
    vi.stubEnv("CABINLY_WORKER_SECRET", "local-test-worker-secret-key");
    expect(bookingRequestConfig()?.mode).toBe("record");
    vi.stubEnv("CABINLY_INVOICING_ENABLED", "false");
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const id = randomUUID();
    const body = new URLSearchParams({
      slug: "bumbly",
      requestId: id,
      checkIn: "2027-05-14",
      checkOut: "2027-05-16",
      email: "guest@example.test",
      invite,
    });
    const response = await submitBooking(
      new Request("http://localhost/api/bookings", { method: "POST", body }),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      "http://localhost/booking-requested",
    );
    const sql = bookingDatabase();
    const [saved] = await sql`
      select s.status, (s.quote->>'total')::int as total, j.invoice_id,
        j.provider_environment, j.attempts,
        j.run_after = 'infinity'::timestamptz as parked
      from cabinly.stays s join cabinly.invoice_jobs j on j.stay_id = s.id
      where s.id = ${id}
    `;
    expect(saved).toEqual({
      status: "held",
      total: 60420,
      invoice_id: null,
      provider_environment: "sandbox",
      attempts: 0,
      parked: true,
    });
    await expect(processInvoiceJob(settings, id)).resolves.toBe(false);
    expect(network).not.toHaveBeenCalled();
    vi.stubEnv("CABINLY_INVOICING_ENABLED", "true");
    vi.stubEnv("CABINLY_SQUARE_INVOICE_ENV", undefined);
    vi.stubEnv("CABINLY_BOOKING_INVITE", undefined);
    vi.stubEnv("CABINLY_WORKER_SECRET", undefined);
    expect(bookingRequestConfig()?.invoicing).toEqual({
      mode: "sandbox",
      accessToken: "test-token",
      locationId: "test-location",
    });
    body.set("email", "guest@example.net");
    const invalidSandboxEmail = await submitBooking(
      new Request("http://localhost/api/bookings", { method: "POST", body }),
    );
    expect(invalidSandboxEmail.status).toBe(303);
    expect(invalidSandboxEmail.headers.get("location")).toBe(
      "http://localhost/checkout/bumbly?checkIn=2027-05-14&checkOut=2027-05-16&bookingError=sandbox-email",
    );
    await expect(processInvoiceJob(settings, id)).resolves.toBe(false);
    expect(network).not.toHaveBeenCalled();
    vi.stubEnv("CABINLY_SQUARE_INVOICE_ENV", "");
    expect(bookingRequestConfig()?.invoicing?.mode).toBe("sandbox");
    vi.stubEnv("CABINLY_SQUARE_INVOICE_ENV", "invalid");
    expect(bookingRequestConfig()?.invoicing).toBeUndefined();
    vi.stubEnv("CABINLY_SQUARE_INVOICE_ENV", "live");
    vi.stubEnv("SQUARE_LIVE_ACCESS_TOKEN", "test-token");
    vi.stubEnv("SQUARE_LIVE_LOCATION_ID", "test-location");
    expect(bookingRequestConfig()?.invoicing).toBeUndefined();
  });

  it("deletes a stay once, releases its nights, and simulates voiding its invoice", async () => {
    const stay = request("deletion");
    const sql = bookingDatabase();
    await holdStay(stay);
    await sql`update cabinly.invoice_jobs set invoice_id = 'test-void' where stay_id = ${stay.id}`;
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const results = await Promise.all([
      deleteReservation(stay.id),
      deleteReservation(stay.id),
    ]);
    expect(results.sort()).toEqual(["deleted", "missing"]);
    expect(await databaseCalendar.blockedRanges(stay.propertyId)).toEqual([]);
    await expect(holdStay(stay)).resolves.toBe(false);
    await expect(holdStay({ ...stay, id: randomUUID() })).resolves.toBe(true);
    await expect(processInvoiceVoidJobs()).resolves.toBe(1);
    await expect(processInvoiceVoidJobs()).resolves.toBe(0);
    const [job] = await sql`
      select invoice_id, outcome from cabinly.invoice_void_jobs where stay_id = ${stay.id}
    `;
    expect(job).toEqual({ invoice_id: "test-void", outcome: "simulated" });
    expect(
      await sql`select stay_id from cabinly.invoice_jobs where stay_id = ${stay.id}`,
    ).toEqual([]);
    expect(network).not.toHaveBeenCalled();
  });

  it("manually confirms a stay without checking or recording payment", async () => {
    const stay = request("confirmation");
    const sql = bookingDatabase();
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    await holdStay(stay);
    await sql`update cabinly.invoice_jobs set invoice_id = 'test-confirm' where stay_id = ${stay.id}`;

    await expect(confirmReservation(stay.id)).resolves.toBe("confirmed");
    await expect(confirmReservation(stay.id)).resolves.toBe("confirmed");
    await expect(deleteReservation(stay.id)).resolves.toBe("already-confirmed");
    await expect(processInvoiceJob(settings, stay.id)).resolves.toBe(false);

    const [confirmed] = await sql`
      select s.status, s.hold_until, j.payment_verified_at,
        j.finished_at is not null as job_finished
      from cabinly.stays s join cabinly.invoice_jobs j on j.stay_id = s.id
      where s.id = ${stay.id}
    `;
    expect(confirmed).toEqual({
      status: "confirmed",
      hold_until: null,
      payment_verified_at: null,
      job_finished: true,
    });
    expect(await databaseCalendar.blockedRanges(stay.propertyId)).toEqual([
      stay.dates,
    ]);

    const withoutInvoice = request("confirmation-without-invoice");
    await holdStay(withoutInvoice);
    await expect(confirmReservation(withoutInvoice.id)).resolves.toBe(
      "confirmed",
    );
    expect(network).not.toHaveBeenCalled();
  });

  it("reconciles a lost publish response and cancels before releasing at expiry", async () => {
    const stay = request("invoice");
    await holdStay(stay);
    const sql = bookingDatabase();
    let published = false;
    let canceled = false;
    let publishCalls = 0;
    const square = vi.fn(async (input: string, options: RequestInit) => {
      expect(new URL(input).hostname).toBe("connect.squareupsandbox.com");
      const path = new URL(input).pathname;
      if (path === "/v2/customers")
        return Response.json({ customer: { id: "customer" } });
      if (path === "/v2/orders")
        return Response.json({
          order: {
            id: "order",
            total_money: { amount: 60420, currency: "USD" },
          },
        });
      if (path === "/v2/invoices")
        return Response.json({
          invoice: { id: "invoice", version: 0, status: "DRAFT" },
        });
      if (path === "/v2/invoices/invoice/publish") {
        publishCalls++;
        expect(JSON.parse(String(options.body)).idempotency_key).toBe(
          stay.id + "-publish",
        );
        published = true;
        throw new Error("connection dropped after Square committed");
      }
      if (path === "/v2/invoices/invoice/cancel") {
        expect(await databaseCalendar.blockedRanges("invoice")).toEqual([
          stay.dates,
        ]);
        canceled = true;
        return Response.json({
          invoice: { id: "invoice", version: 2, status: "CANCELED" },
        });
      }
      if (path === "/v2/invoices/invoice" && published) {
        return Response.json({
          invoice: { id: "invoice", version: 1, status: "UNPAID" },
        });
      }
      throw new Error(`Unexpected Square path ${path}`);
    });
    vi.stubGlobal("fetch", square);
    expect(await processInvoiceJob(settings, stay.id)).toBe(true);
    await sql`update cabinly.invoice_jobs set run_after = now() where stay_id = ${stay.id}`;
    expect(await processInvoiceJob(settings, stay.id)).toBe(true);
    const [job] =
      await sql`select invoice_id, published_at from cabinly.invoice_jobs where stay_id = ${stay.id}`;
    expect(job).toMatchObject({
      invoice_id: "invoice",
      published_at: expect.any(Date),
    });
    expect(publishCalls).toBe(1);
    await sql`update cabinly.stays set hold_until = now() - interval '1 second' where id = ${stay.id}`;
    await sql`update cabinly.invoice_jobs set run_after = now() where stay_id = ${stay.id}`;
    expect(await processInvoiceJob(settings, stay.id)).toBe(true);
    expect(canceled).toBe(true);
    await expect(databaseCalendar.blockedRanges("invoice")).resolves.toEqual(
      [],
    );
  });
});
