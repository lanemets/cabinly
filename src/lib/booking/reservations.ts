import { bookingDatabase } from "./database";

type Reservation = {
  id: string;
  property_id: string;
  check_in: string;
  check_out: string;
  guest_email: string | null;
  status: string;
};

export function listReservations() {
  return bookingDatabase()<Reservation[]>`
    select id, property_id, check_in::text, check_out::text, guest_email, status
    from cabinly.stays
    where status <> 'blocked'
    order by check_in desc, created_at desc, id
  `;
}

export function deleteReservation(id: string) {
  return bookingDatabase().begin(async (sql) => {
    // Serialize deletion against replays of the original booking request.
    await sql`select pg_advisory_xact_lock(hashtextextended(${id}, 0))`;
    const [job] = await sql<
      {
        invoice_id: string | null;
        provider_environment: string;
        busy: boolean;
      }[]
    >`
      select invoice_id, provider_environment, coalesce(lease_until > now(), false) as busy
      from cabinly.invoice_jobs where stay_id = ${id} for update
    `;
    if (job?.busy) return "busy";

    const [stay] = await sql`
      select id from cabinly.stays where id = ${id} and status <> 'blocked' for update
    `;
    if (!stay) return "missing";

    await sql`
      insert into cabinly.invoice_void_jobs (stay_id, invoice_id, provider_environment)
      values (${id}, ${job?.invoice_id ?? null}, ${job?.provider_environment ?? null})
    `;
    await sql`delete from cabinly.invoice_jobs where stay_id = ${id}`;
    await sql`delete from cabinly.stays where id = ${id}`;
    return "deleted";
  });
}
