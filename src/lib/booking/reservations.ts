import { bookingDatabase } from "./database";

type Reservation = {
  id: string;
  property_id: string;
  check_in: string;
  check_out: string;
  guest_email: string | null;
  status: string;
  invoice_id: string | null;
};

export function listReservations() {
  return bookingDatabase()<Reservation[]>`
    select s.id, s.property_id, s.check_in::text, s.check_out::text, s.guest_email,
      s.status, j.invoice_id
    from cabinly.stays s
    left join cabinly.invoice_jobs j on j.stay_id = s.id
    where s.status <> 'blocked'
    order by s.check_in desc, s.created_at desc, s.id
  `;
}

export function deleteReservation(id: string) {
  return changeReservation(id, "delete");
}

export function confirmReservation(id: string) {
  return changeReservation(id, "confirm");
}

function changeReservation(id: string, action: "confirm" | "delete") {
  return bookingDatabase().begin(async (sql) => {
    // Serialize deletion against replays of the original booking request.
    await sql`select pg_advisory_xact_lock(hashtextextended(${id}, 0))`;
    const [job] = await sql<
      {
        invoice_id: string | null;
        provider_environment: "sandbox" | "live";
        busy: boolean;
      }[]
    >`
      select invoice_id, provider_environment,
        coalesce(lease_until > now(), false) as busy
      from cabinly.invoice_jobs where stay_id = ${id} for update
    `;
    if (job?.busy) return "busy";

    const [stay] = await sql<{ status: string }[]>`
      select status from cabinly.stays where id = ${id} and status <> 'blocked' for update
    `;
    if (!stay) return "missing";
    if (stay.status === "confirmed") {
      return action === "confirm" ? "confirmed" : "already-confirmed";
    }
    if (action === "confirm" && stay.status !== "held") return "not-held";
    if (action === "confirm") {
      await sql`
        update cabinly.invoice_jobs
        set finished_at = coalesce(finished_at, now()),
          lease_token = null, lease_until = null, needs_review = false
        where stay_id = ${id}
      `;
      await sql`
        update cabinly.stays set status = 'confirmed', hold_until = null where id = ${id}
      `;
      return "confirmed";
    }

    await sql`
      insert into cabinly.invoice_void_jobs (stay_id, invoice_id, provider_environment)
      values (${id}, ${job?.invoice_id ?? null}, ${job?.provider_environment ?? null})
    `;
    await sql`delete from cabinly.invoice_jobs where stay_id = ${id}`;
    await sql`delete from cabinly.stays where id = ${id}`;
    return "deleted";
  });
}
