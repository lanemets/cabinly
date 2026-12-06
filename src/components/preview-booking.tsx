"use client";

import { useState } from "react";
import { PreviewCalendar } from "@/components/preview-calendar";
import { dayNumber, type DateRange } from "@/lib/preview/dates";

export function PreviewBooking({
  slug,
  dates,
  earliest,
  blocks,
  minimumNights,
}: {
  slug: string;
  dates: DateRange;
  earliest: string;
  blocks: readonly DateRange[];
  minimumNights: number;
}) {
  const [checkIn, setCheckIn] = useState(dates.checkIn);
  const calendarDate =
    Number.isFinite(dayNumber(checkIn)) && checkIn >= earliest
      ? checkIn
      : earliest;

  return (
    <section id="booking" className="booking-panel preview-booking">
      <p className="eyebrow">YOUR STAY · PRIVATE PREVIEW</p>
      <h2>Explore your dates.</h2>
      <p>
        Choose at least {minimumNights} nights. The calendar shows which dates
        are eligible for a quote. Availability remains unverified.
      </p>
      <PreviewCalendar
        key={calendarDate.slice(0, 7)}
        earliest={earliest}
        blocks={blocks}
        initialDate={calendarDate}
      />
      <form action={`/checkout/${slug}`} className="preview-form">
        <label>
          Check-in
          <input
            name="checkIn"
            type="date"
            min={earliest}
            value={checkIn}
            onChange={(event) => setCheckIn(event.currentTarget.value)}
            required
          />
        </label>
        <label>
          Check-out
          <input
            name="checkOut"
            type="date"
            min={earliest}
            defaultValue={dates.checkOut}
            required
          />
        </label>
        <button className="button" type="submit">
          Review checkout preview
        </button>
      </form>
      <p className="fine-print">
        Payment and reservation services are disconnected. A quote does not
        reserve or hold dates.
      </p>
    </section>
  );
}
