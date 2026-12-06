export type DateRange = { checkIn: string; checkOut: string };

const dayMs = 86_400_000;

// Treat calendar labels as UTC ordinals for arithmetic, independent of DST.
export function dayNumber(date: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return NaN;
  const ms = Date.parse(date + "T00:00:00Z");
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === date
    ? ms / dayMs
    : NaN;
}

export function addDays(date: string, days: number) {
  return new Date((dayNumber(date) + days) * dayMs).toISOString().slice(0, 10);
}

export function propertyDate(now: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((part) => parts.find(({ type }) => type === part)?.value)
    .join("-");
}

export function isDateRange(range: DateRange) {
  return dayNumber(range.checkOut) > dayNumber(range.checkIn);
}

export function overlaps(a: DateRange, b: DateRange) {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut;
}

export function unblock(ranges: readonly DateRange[], removal: DateRange) {
  return ranges.flatMap((range) => {
    if (!overlaps(range, removal)) return [range];
    return [
      { checkIn: range.checkIn, checkOut: removal.checkIn },
      { checkIn: removal.checkOut, checkOut: range.checkOut },
    ].filter(isDateRange);
  });
}

export function readDates(
  query: Record<string, string | string[] | undefined>,
): DateRange {
  return {
    checkIn: typeof query.checkIn === "string" ? query.checkIn : "",
    checkOut: typeof query.checkOut === "string" ? query.checkOut : "",
  };
}
