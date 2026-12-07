"use client";

import { useState } from "react";
import { PreviewCalendar } from "@/components/preview-calendar";
import {
  addDays,
  dayNumber,
  overlaps,
  type DateRange,
} from "@/lib/preview/dates";

const emptyRange: DateRange = { checkIn: "", checkOut: "" };
const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function PreviewBooking({
  slug,
  dates,
  earliest,
  blocks,
  minimumNights,
  invoicesEnabled = false,
}: {
  slug: string;
  dates: DateRange;
  earliest: string;
  blocks: readonly DateRange[];
  minimumNights: number;
  invoicesEnabled?: boolean;
}) {
  function canCheckIn(date: string) {
    return (
      Number.isFinite(dayNumber(date)) &&
      date >= earliest &&
      canCheckOut(date, addDays(date, minimumNights))
    );
  }

  function canCheckOut(checkIn: string, checkOut: string) {
    return (
      dayNumber(checkOut) - dayNumber(checkIn) >= minimumNights &&
      !blocks.some((block) => overlaps(block, { checkIn, checkOut }))
    );
  }

  const [range, setRange] = useState<DateRange>(() => {
    if (!canCheckIn(dates.checkIn)) return emptyRange;
    return {
      checkIn: dates.checkIn,
      checkOut: canCheckOut(dates.checkIn, dates.checkOut)
        ? dates.checkOut
        : "",
    };
  });
  const { checkIn, checkOut } = range;
  const choosingCheckout = Boolean(checkIn && !checkOut);
  const nights = dayNumber(checkOut) - dayNumber(checkIn);

  function selectDate(date: string) {
    setRange(
      choosingCheckout
        ? { checkIn, checkOut: date }
        : { checkIn: date, checkOut: "" },
    );
  }

  return (
    <section id="booking" className="booking-panel preview-booking">
      <p className="eyebrow">YOUR STAY</p>
      <h2>Explore your dates.</h2>
      <p>
        Select check-in and check-out on the calendar. Minimum stay is{" "}
        {minimumNights} nights. Availability remains unverified.
      </p>
      <PreviewCalendar
        earliest={earliest}
        blocks={blocks}
        initialDate={checkIn}
        selection={{
          range,
          canSelect: (date) =>
            choosingCheckout ? canCheckOut(checkIn, date) : canCheckIn(date),
          onSelect: selectDate,
        }}
      />
      <form action={`/checkout/${slug}`} className="preview-form">
        <input type="hidden" name="checkIn" value={checkIn} />
        <input type="hidden" name="checkOut" value={checkOut} />
        <div className="calendar-selection" role="status">
          {checkIn && (
            <span>
              Check-in{" "}
              <strong>
                {shortDate.format(new Date(checkIn + "T00:00:00Z"))}
              </strong>
            </span>
          )}
          {checkOut ? (
            <span>
              Check-out{" "}
              <strong>
                {shortDate.format(new Date(checkOut + "T00:00:00Z"))}
              </strong>
              {" · "}
              {nights} nights
            </span>
          ) : (
            <span>
              {choosingCheckout
                ? "Select a check-out date."
                : "Select a check-in date."}
            </span>
          )}
        </div>
        {checkIn && (
          <button
            className="text-link calendar-clear"
            type="button"
            onClick={() => setRange(emptyRange)}
          >
            Clear dates
          </button>
        )}
        <button className="button" type="submit" disabled={!checkOut}>
          Review estimate
        </button>
      </form>
      <p className="fine-print">
        {invoicesEnabled
          ? "An invitation is required to request an invoice."
          : "Cabinly checks availability after you email your request. Payments are currently closed."}
      </p>
    </section>
  );
}
