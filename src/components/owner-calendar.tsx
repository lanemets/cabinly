"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { PreviewCalendar } from "@/components/preview-calendar";
import { isDateRange, unblock, type DateRange } from "@/lib/preview/dates";

const storageKey = "cabinly:owner-preview:deep-creek:blocks";
const changed = "cabinly:local-calendar-change";
const empty = "[]";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changed, notify);
  };
}

function snapshot() {
  try {
    return localStorage.getItem(storageKey) ?? empty;
  } catch {
    return empty;
  }
}

function readLocalBlocks(raw: string): DateRange[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter(
          (range): range is DateRange =>
            range &&
            typeof range.checkIn === "string" &&
            typeof range.checkOut === "string" &&
            isDateRange(range),
        )
      : [];
  } catch {
    return [];
  }
}

export function OwnerCalendar({
  earliest,
  configured,
}: {
  earliest: string;
  configured: readonly DateRange[];
}) {
  const stored = useSyncExternalStore(subscribe, snapshot, () => empty);
  const local = readLocalBlocks(stored);
  const [message, setMessage] = useState("");

  function save(ranges: DateRange[], success: string) {
    try {
      if (ranges.length)
        localStorage.setItem(storageKey, JSON.stringify(ranges));
      else localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(changed));
      setMessage(success);
    } catch {
      setMessage("This browser would not save the local calendar change.");
    }
  }

  function edit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget);
    const range = {
      checkIn: String(data.get("checkIn")),
      checkOut: String(data.get("checkOut")),
    };
    if (!isDateRange(range)) {
      setMessage("Enter valid dates with the end after the start.");
      return;
    }
    const current = readLocalBlocks(snapshot());
    if (submitter?.getAttribute("value") === "unblock") {
      save(unblock(current, range), "Local demonstration range unblocked.");
    } else {
      save([...current, range], "Local demonstration range blocked.");
    }
  }

  return (
    <div className="checkout-grid">
      <div>
        <form className="preview-form owner-form" onSubmit={edit}>
          <label>
            First blocked night
            <input name="checkIn" type="date" required />
          </label>
          <label>
            End date (excluded)
            <input name="checkOut" type="date" required />
          </label>
          <button className="button" name="action" value="block">
            Block range
          </button>
          <button className="button" name="action" value="unblock">
            Unblock range
          </button>
        </form>
        <button
          className="text-link owner-reset"
          type="button"
          onClick={() => save([], "Local demonstration blocks reset.")}
        >
          Reset local blocks
        </button>
        <p role="status">{message}</p>
        <h2>Local blocked ranges</h2>
        {local.length ? (
          <ul>
            {local.map((range, index) => (
              <li key={index}>
                {range.checkIn} to {range.checkOut} (end excluded)
              </li>
            ))}
          </ul>
        ) : (
          <p>No local blocks.</p>
        )}
      </div>
      <section
        className="booking-panel checkout-summary"
        aria-label="Owner calendar"
      >
        <PreviewCalendar
          earliest={earliest}
          blocks={[...configured, ...local]}
        />
      </section>
    </div>
  );
}
