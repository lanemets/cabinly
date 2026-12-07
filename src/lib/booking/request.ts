import { contactEmail } from "@/data/content";
import type { DateRange } from "@/lib/preview/dates";
import { formatUsd, type quoteStay } from "@/lib/preview/quote";

export function bookingRequestHref(
  name: string,
  dates: DateRange,
  quote: Exclude<Awaited<ReturnType<typeof quoteStay>>, { error: string }>,
) {
  const subject = `Booking request for ${name}`;
  const body = [
    `Hello Cabinly, I’d like to request these dates for ${name}.`,
    "",
    `Check-in: ${dates.checkIn}`,
    `Check-out: ${dates.checkOut}`,
    `Accommodation (${quote.nights} nights): ${formatUsd(quote.accommodation)}`,
    `Cleaning: ${formatUsd(quote.cleaning)}`,
    ...quote.taxes.map(
      (tax) =>
        `${tax.label} (${tax.basisPoints / 100}%): ${formatUsd(tax.cents)}`,
    ),
    `Estimated total: ${formatUsd(quote.total)} USD`,
    "",
    "Please let me know whether the dates are available and what the next steps are.",
  ].join("\r\n");
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
