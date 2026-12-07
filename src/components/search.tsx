"use client";
import { campaignKeys } from "@/lib/analytics";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { destinations, properties } from "@/data/content";
export function SearchForm() {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  return (
    <form
      className="search-box"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const params = new URLSearchParams(
          Array.from(data.entries()).map(([k, v]) => [k, String(v)]),
        );
        const landing = new URLSearchParams(window.location.search);
        for (const key of campaignKeys) {
          const value = landing.get(key);
          if (value) params.set(key, value.slice(0, 200));
        }
        router.push("/properties?" + params.toString());
      }}
    >
      <label>
        <span>
          <MapPin size={13} /> WHERE TO?
        </span>
        <select name="destination" defaultValue="deep-creek">
          {destinations.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}, {d.region}
            </option>
          ))}
          <option value="">All destinations</option>
        </select>
      </label>
      <label>
        <span>CHECK-IN</span>
        <input
          aria-label="Check-in"
          name="checkIn"
          type="date"
          min={new Date().toISOString().slice(0, 10)}
          value={checkIn}
          onChange={(e) => {
            setCheckIn(e.target.value);
            if (checkOut <= e.target.value) setCheckOut("");
          }}
        />
      </label>
      <label>
        <span>CHECK-OUT</span>
        <input
          aria-label="Check-out"
          name="checkOut"
          type="date"
          min={
            checkIn
              ? new Date(new Date(checkIn).getTime() + 86400000)
                  .toISOString()
                  .slice(0, 10)
              : new Date().toISOString().slice(0, 10)
          }
          value={checkOut}
          required={!!checkIn}
          onChange={(e) => setCheckOut(e.target.value)}
        />
      </label>
      {properties.some((property) => property.maxGuests !== undefined) && (
        <label className="search-party">
          <span>GUESTS</span>
          <select name="guests" aria-label="Guests">
            <option value="1">Add guests</option>
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n} guests
              </option>
            ))}
          </select>
        </label>
      )}
      <button className="button" type="submit">
        <Search size={18} /> Find my escape
      </button>
    </form>
  );
}
