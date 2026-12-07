import type { PreviewConfig } from "./config";
import { dayNumber, overlaps, type DateRange } from "./dates";
import {
  configuredCalendar,
  earliestCheckIn,
  type AvailabilitySource,
} from "./availability";

export async function quoteStay(
  propertyId: string,
  config: PreviewConfig,
  dates: DateRange,
  now = new Date(),
  availability: AvailabilitySource = configuredCalendar(config),
) {
  const nights = dayNumber(dates.checkOut) - dayNumber(dates.checkIn);
  if (!Number.isInteger(nights))
    return { error: "Enter valid check-in and check-out dates." } as const;
  if (nights <= 0)
    return { error: "Check-out must be after check-in." } as const;
  const earliest = earliestCheckIn(config, now);
  if (dates.checkIn < earliest)
    return {
      error: `Choose a check-in on or after ${earliest} (property local date).`,
    } as const;
  if (nights < config.minimumNights)
    return {
      error: `Choose at least ${config.minimumNights} nights.`,
    } as const;
  const blocks = await availability.blockedRanges(propertyId);
  if (blocks.some((block) => overlaps(block, dates)))
    return {
      error: "The stay overlaps blocked nights. Choose different dates.",
    } as const;

  const accommodation = nights * config.nightlyCents;
  const cleaning = config.cleaningCents;
  const taxes = config.taxes.map(({ label, basisPoints, taxable }) => {
    const base =
      (taxable.accommodation ? accommodation : 0) +
      (taxable.cleaning ? cleaning : 0);
    // Each tax rounds independently to the nearest cent, half up.
    return {
      label,
      basisPoints,
      cents: Math.floor((base * basisPoints + 5000) / 10000),
    };
  });
  return {
    nights,
    accommodation,
    cleaning,
    taxes,
    total: taxes.reduce(
      (total, tax) => total + tax.cents,
      accommodation + cleaning,
    ),
    availability: "unverified",
  } as const;
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatUsd(cents: number) {
  return usd.format(cents / 100);
}
