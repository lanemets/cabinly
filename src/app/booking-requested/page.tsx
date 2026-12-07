import Link from "next/link";

export const metadata = { title: "After requesting an invoice" };

export default function BookingRequested() {
  return (
    <section className="shell page-space editorial">
      <h1>After requesting an invoice.</h1>
      <p>
        If you submitted a request, it has been queued for invoicing. In live
        mode, Square sends the invoice to the email you entered. Cabinly
        confirms the booking separately after checking payment.
      </p>
      <Link className="text-link" href="/contact">
        Contact Cabinly
      </Link>
    </section>
  );
}
