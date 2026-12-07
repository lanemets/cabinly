"use client";

import { useState } from "react";
import { addDays, dayNumber, type DateRange } from "@/lib/preview/dates";
import { calendarDay } from "@/lib/preview/availability";

const monthLabel = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateLabel = new Intl.DateTimeFormat("en-US", {
  dateStyle: "full",
  timeZone: "UTC",
});

export function PreviewCalendar({
  earliest,
  blocks,
  initialDate,
  selection,
}: {
  earliest: string;
  blocks: readonly DateRange[];
  initialDate?: string;
  selection?: {
    range: DateRange;
    canSelect: (date: string) => boolean;
    onSelect: (date: string) => void;
  };
}) {
  const earliestMonth = earliest.slice(0, 7) + "-01";
  const [month, setMonth] = useState(
    () =>
      (initialDate && Number.isFinite(dayNumber(initialDate))
        ? initialDate
        : earliest
      ).slice(0, 7) + "-01",
  );
  const monthStart = new Date(month + "T00:00:00Z");
  const leading = monthStart.getUTCDay();
  const last = new Date(monthStart.getTime());
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const length = last.getUTCDate();

  function shiftMonth(amount: number) {
    const next = new Date(month + "T00:00:00Z");
    next.setUTCMonth(next.getUTCMonth() + amount);
    setMonth(next.toISOString().slice(0, 10));
  }

  return (
    <div className="preview-calendar">
      <div className="calendar-toolbar">
        <button
          type="button"
          aria-label="Previous month"
          disabled={selection ? month <= earliestMonth : month === "1000-01-01"}
          onClick={() => shiftMonth(-1)}
        >
          ‹
        </button>
        <strong aria-live="polite">{monthLabel.format(monthStart)}</strong>
        <button
          type="button"
          aria-label="Next month"
          disabled={month === "9999-12-01"}
          onClick={() => shiftMonth(1)}
        >
          ›
        </button>
      </div>
      <table aria-label="Night-by-night preview calendar">
        <thead>
          <tr>
            {[
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ].map((day) => (
              <th scope="col" key={day}>
                <abbr title={day}>{day.slice(0, 2)}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from(
            { length: Math.ceil((leading + length) / 7) },
            (_, week) => (
              <tr key={week}>
                {Array.from({ length: 7 }, (_, weekday) => {
                  const day = week * 7 + weekday - leading + 1;
                  if (day < 1 || day > length) return <td key={weekday} />;
                  const date = addDays(month, day - 1);
                  const status = calendarDay(date, earliest, blocks);
                  const kind =
                    status === "Blocked"
                      ? "blocked"
                      : status === "Outside preview"
                        ? "outside"
                        : "eligible";
                  if (selection) {
                    const { checkIn, checkOut } = selection.range;
                    const endpoint = date === checkIn || date === checkOut;
                    const inRange = date > checkIn && date < checkOut;
                    const selectable = selection.canSelect(date);
                    const label = dateLabel.format(
                      new Date(date + "T00:00:00Z"),
                    );
                    const detail =
                      date === checkIn
                        ? "Selected check-in"
                        : date === checkOut
                          ? "Selected check-out"
                          : inRange
                            ? "Selected night"
                            : selectable && checkIn && !checkOut
                              ? "Choose as check-out"
                              : status;
                    const dayClass = endpoint
                      ? "range-endpoint"
                      : inRange
                        ? "range-night"
                        : kind;
                    return (
                      <td key={weekday}>
                        <button
                          className={`calendar-day ${dayClass}`}
                          type="button"
                          aria-label={`${label}. ${detail}`}
                          disabled={!selectable && !endpoint}
                          aria-disabled={!selectable || undefined}
                          onClick={() => {
                            if (selectable) selection.onSelect(date);
                          }}
                        >
                          {day}
                        </button>
                      </td>
                    );
                  }
                  return (
                    <td key={weekday}>
                      <span className={kind}>
                        <span className="sr-only">
                          {date}, {status}.{" "}
                        </span>
                        <span aria-hidden="true">{day}</span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            ),
          )}
        </tbody>
      </table>
      <ul className="calendar-legend">
        <li className="eligible">Eligible · availability unverified</li>
        <li className="blocked">Blocked</li>
        <li className="outside">Outside preview</li>
      </ul>
    </div>
  );
}
