import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { OwnerCalendar } from "@/components/owner-calendar";
import {
  configuredCalendar,
  earliestCheckIn,
} from "@/lib/preview/availability";
import { bumblyBooking } from "@/lib/preview/config";
import { localOwnerAccess } from "@/lib/preview/access";

export const metadata = { title: "Local owner calendar" };

export default async function LocalOwnerCalendar() {
  const incoming = await headers();
  // Only the loopback development server exposes this page. Proxy also checks
  // the request before serving any owner route.
  if (!localOwnerAccess(new Request("http://127.0.0.1", { headers: incoming })))
    notFound();
  return (
    <section className="shell section checkout-preview">
      <p className="eyebrow">LOCAL DEVELOPMENT · DEMONSTRATION DATA</p>
      <h1>Owner calendar preview</h1>
      <p>
        Changes stay in this browser and apply only to this owner preview. They
        do not sync across devices, affect guest quotes, create reservations, or
        prevent real double bookings.
      </p>
      <p>
        Use a separate operational calendar to hold dates and record bookings.
      </p>
      <OwnerCalendar
        earliest={earliestCheckIn(bumblyBooking)}
        configured={await configuredCalendar(bumblyBooking).blockedRanges(
          "bumbly",
        )}
      />
    </section>
  );
}
