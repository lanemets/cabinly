import postgres from "postgres";
import type { AvailabilitySource } from "@/lib/preview/availability";
import type { DateRange } from "@/lib/preview/dates";
import type { quoteStay } from "@/lib/preview/quote";

export type BookingQuote = Exclude<
  Awaited<ReturnType<typeof quoteStay>>,
  { error: string }
>;

export type BookingMode = "record" | "sandbox" | "live";

export function bookingMode(): BookingMode | undefined {
  const mode = process.env.CABINLY_BOOKING_MODE;
  return mode === "record" || mode === "sandbox" || mode === "live"
    ? mode
    : undefined;
}

let client: ReturnType<typeof postgres> | undefined;

export function bookingDatabaseUrl() {
  return (
    process.env.CABINLY_DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.STORAGE_POSTGRES_URL
  );
}

export function bookingDatabase() {
  const url = bookingDatabaseUrl();
  if (!url) throw new Error("Booking database is not configured.");
  return (client ??= postgres(url, { prepare: false, max: 2 }));
}

export const databaseCalendar: AvailabilitySource = {
  async blockedRanges(propertyId) {
    return bookingDatabase()<DateRange[]>`
      select check_in::text as "checkIn", check_out::text as "checkOut"
      from cabinly.stays
      where property_id = ${propertyId}
        and status in ('held', 'confirmed', 'blocked')
        and check_out >= current_date
    `;
  },
};

export function bookingCalendar(
  configured: AvailabilitySource,
): AvailabilitySource {
  if (!bookingMode() || !bookingDatabaseUrl()) return configured;
  return {
    async blockedRanges(propertyId) {
      const [configuredBlocks, databaseBlocks] = await Promise.all([
        configured.blockedRanges(propertyId),
        databaseCalendar.blockedRanges(propertyId),
      ]);
      return [...configuredBlocks, ...databaseBlocks];
    },
  };
}

export async function holdStay(input: {
  id: string;
  propertyId: string;
  dates: DateRange;
  email: string;
  quote: BookingQuote;
  mode: BookingMode;
}) {
  const { id, propertyId, dates, email, quote, mode } = input;
  const recordOnly = mode === "record";
  const providerEnvironment = recordOnly ? "sandbox" : mode;
  const sql = bookingDatabase();

  return sql.begin(async (transaction) => {
    const [inserted] = await transaction`
      insert into cabinly.stays
        (id, property_id, check_in, check_out, guest_email, quote, hold_until, status)
      values (${id}, ${propertyId}, ${dates.checkIn}, ${dates.checkOut}, ${email},
              ${transaction.json(quote)}, now() + interval '24 hours', 'held')
      on conflict (id) do nothing
      returning id
    `;

    if (inserted) {
      await transaction`
        insert into cabinly.invoice_jobs (stay_id, provider_environment, run_after)
        values (${id}, ${providerEnvironment},
                case when ${recordOnly} then 'infinity'::timestamptz else now() end)
      `;
      return true;
    }

    const [match] = await transaction`
      select s.id from cabinly.stays s
      join cabinly.invoice_jobs j on j.stay_id = s.id
      where s.id = ${id} and s.property_id = ${propertyId}
        and s.check_in = ${dates.checkIn} and s.check_out = ${dates.checkOut}
        and s.guest_email = ${email} and s.status in ('held', 'confirmed')
        and j.provider_environment = ${providerEnvironment}
        and (j.run_after = 'infinity'::timestamptz) = ${recordOnly}
    `;
    return Boolean(match);
  });
}
