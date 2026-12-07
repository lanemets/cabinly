import Link from "next/link";

export const metadata = { title: "Booking request" };

export default function BookingRequested() {
  return (
    <section className="shell page-space editorial">
      <h1>Booking request.</h1>
      <p>
        A submitted request saves a temporary date hold. Cabinly confirms the
        stay separately.
      </p>
      <Link className="text-link" href="/contact">
        Contact Cabinly
      </Link>
    </section>
  );
}
