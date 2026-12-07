import type { Metadata } from "next";
import Link from "next/link";
import { hasAdminSession } from "@/lib/booking/admin-session";
import { bookingDatabaseUrl } from "@/lib/booking/database";
import { listReservations } from "@/lib/booking/reservations";
import {
  finalizeReservation,
  removeReservation,
  signIn,
  signOut,
} from "./actions";

export const metadata: Metadata = {
  title: "Reservation admin",
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  busy: "Square is processing this reservation’s invoice. Try again in a moment.",
  missing: "This reservation is no longer in the list.",
  unavailable: "The booking database is unavailable.",
  failed: "The reservation could not be removed. Try again.",
  "confirm-failed": "The reservation could not be confirmed. Try again.",
  "not-held": "Only a held reservation can be confirmed.",
  "already-confirmed": "Confirmed reservations cannot be deleted here.",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string; remove?: string }>;
}) {
  const { result, remove } = await searchParams;

  if (!(await hasAdminSession())) {
    return (
      <section className="shell section admin-login">
        <h1>Reservation admin</h1>
        <form action={signIn} className="preview-form booking-request-form">
          <label>
            Username
            <input name="username" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {result === "login" && (
            <p className="field-error" role="alert">
              Unable to sign in. Check your username and password.
            </p>
          )}
          <button className="button" type="submit">
            Sign in
          </button>
        </form>
      </section>
    );
  }

  const connected = Boolean(bookingDatabaseUrl());
  const reservations = connected ? await listReservations() : [];
  const error = result && Object.hasOwn(errors, result) ? errors[result] : null;

  return (
    <section className="shell section">
      <header className="admin-header">
        <h1>Reservations</h1>
        <form action={signOut}>
          <button className="text-link" type="submit">
            Sign out
          </button>
        </form>
      </header>
      {result === "deleted" && (
        <p className="notice" role="status">
          Reservation removed. Its dates are available again.
        </p>
      )}
      {result === "confirmed" && (
        <p className="notice" role="status">
          Reservation confirmed.
        </p>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      {!connected && (
        <p className="notice">
          Connect the booking database to view reservations.
        </p>
      )}
      {connected && reservations.length === 0 && <p>No reservations found.</p>}
      {reservations.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Property</th>
                <th scope="col">Check-in</th>
                <th scope="col">Check-out</th>
                <th scope="col">Guest email</th>
                <th scope="col">Status</th>
                <th scope="col">Invoice ID</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((stay) => (
                <tr key={stay.id}>
                  <td>{stay.property_id}</td>
                  <td>{stay.check_in}</td>
                  <td>{stay.check_out}</td>
                  <td>{stay.guest_email ?? "—"}</td>
                  <td>{stay.status}</td>
                  <td>{stay.invoice_id ?? "—"}</td>
                  <td>
                    {stay.status !== "confirmed" && remove === stay.id ? (
                      <form action={removeReservation} className="admin-delete">
                        <input type="hidden" name="id" value={stay.id} />
                        <p>Permanently remove this reservation?</p>
                        <button className="button" type="submit">
                          Confirm deletion
                        </button>
                        <Link className="text-link" href="/admin">
                          Cancel
                        </Link>
                      </form>
                    ) : (
                      <div className="admin-delete">
                        {stay.status === "held" && (
                          <form action={finalizeReservation}>
                            <input type="hidden" name="id" value={stay.id} />
                            <button className="button" type="submit">
                              Confirm reservation
                            </button>
                          </form>
                        )}
                        {stay.status !== "confirmed" && (
                          <Link
                            className="text-link"
                            href={`/admin?remove=${stay.id}`}
                            prefetch={false}
                            aria-label={`Delete reservation for ${stay.guest_email ?? stay.property_id}, ${stay.check_in} to ${stay.check_out}`}
                          >
                            Delete
                          </Link>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
