"use client";
import { useState } from "react";
import { properties, amenities, destinations } from "@/data/content";
import { filterProperties } from "@/lib/properties";
import { PropertyCard } from "./property-card";
export function Catalog({
  initialDestination = "",
  initialGuests = 1,
  checkIn = "",
  checkOut = "",
  campaign = "",
}: {
  initialDestination?: string;
  initialGuests?: number;
  checkIn?: string;
  checkOut?: string;
  campaign?: string;
}) {
  const [destination, setDestination] = useState(initialDestination);
  const [guests, setGuests] = useState(initialGuests);
  const [selected, setSelected] = useState<string[]>([]);
  const filtered = filterProperties(properties, {
    destination,
    guests,
    amenities: selected,
  });
  const params = new URLSearchParams(campaign);
  if (checkIn) params.set("checkIn", checkIn);
  if (checkOut) params.set("checkOut", checkOut);
  const query = params.size ? "?" + params.toString() : "";
  return (
    <>
      <div className="filter-bar">
        <label>
          Destination
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          >
            <option value="">All destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Guests
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          >
            {Array.from(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, initialGuests]))
              .sort((a, b) => a - b)
              .map((n) => (
                <option key={n} value={n}>
                  {n === 1 ? "Any party size" : `${n}+ guests`}
                </option>
              ))}
          </select>
        </label>
        <button
          className="text-link"
          onClick={() => {
            setDestination("");
            setGuests(1);
            setSelected([]);
          }}
        >
          Clear filters
        </button>
      </div>
      <fieldset className="amenity-filters">
        <legend>Sample amenities</legend>
        {amenities.map((a) => (
          <label key={a}>
            <input
              type="checkbox"
              checked={selected.includes(a)}
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? [...selected, a]
                    : selected.filter((x) => x !== a),
                )
              }
            />
            {a}
          </label>
        ))}
      </fieldset>
      <p className="muted" role="status">
        {filtered.length} {filtered.length === 1 ? "stay" : "stays"} to explore
        {checkIn
          ? ` · Trip preference: ${checkIn}${checkOut ? " to " + checkOut : ""}`
          : ""}
        . Availability is not checked.
      </p>
      {filtered.length ? (
        <div className="property-grid">
          {filtered.map((p) => (
            <PropertyCard key={p.id} property={p} query={query} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>A different kind of escape?</h2>
          <p>
            No properties match these filters. Try a smaller group or clear your
            amenities.
          </p>
          <button
            className="button"
            onClick={() => {
              setDestination("");
              setGuests(1);
              setSelected([]);
            }}
          >
            Show all stays
          </button>
        </div>
      )}
    </>
  );
}
