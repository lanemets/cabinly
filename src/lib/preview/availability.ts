import { propertyDate, type DateRange } from "./dates";
import type { PreviewConfig } from "./config";

export interface AvailabilitySource {
  blockedRanges(propertyId: string): Promise<readonly DateRange[]>;
}

export function configuredCalendar(config: PreviewConfig): AvailabilitySource {
  return { blockedRanges: async () => config.blockedDates };
}

export function earliestCheckIn(config: PreviewConfig, now = new Date()) {
  const today = propertyDate(now, config.timezone);
  return today > config.opensOn ? today : config.opensOn;
}

export function calendarDay(
  date: string,
  earliest: string,
  blocks: readonly DateRange[],
) {
  if (blocks.some((block) => block.checkIn <= date && date < block.checkOut))
    return "Blocked";
  return date < earliest ? "Outside preview" : "Eligible · unverified";
}
