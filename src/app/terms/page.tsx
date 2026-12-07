import Link from "next/link";
import { contactEmail } from "@/data/content";
import { metadata as seo } from "@/lib/seo";

export const metadata = seo(
  "Booking policies for Bumbly",
  "Cabinly’s draft booking, cancellation, refund, and payment dispute policies for owner review.",
  "/terms",
);

export default function Page() {
  return (
    <article className="shell page-space editorial">
      <h1>Booking policies for Bumbly.</h1>
      <p className="notice">
        Draft for owner review. These are proposed policies. Payments are
        currently closed.
      </p>
      <h2>Requesting and confirming a stay</h2>
      <p>
        An estimate leaves dates unreserved. An accepted online request
        temporarily holds dates. Cabinly agrees the dates, total in USD,
        applicable terms, and deadline with you before any payment. When
        payments open, the owner sends a Square invoice for that stay. The
        booking is confirmed when Cabinly emails a separate confirmation after
        verifying payment. A payment receipt is evidence of payment only.
      </p>
      <h2>Guest cancellation</h2>
      <p>
        The proposed policy is non-refundable for guest cancellations, subject
        to applicable law and any exceptions disclosed in your written booking
        terms. Contact Cabinly promptly to request a cancellation.
      </p>
      <h2>Owner cancellation or unavailable accommodation</h2>
      <p>
        If Cabinly cancels or cannot provide the agreed accommodation, Cabinly
        will return the full amount paid for the stay. Cabinly may offer a
        replacement or different dates, which you can choose to accept.
      </p>
      <h2>Duplicate payments, errors, and disputes</h2>
      <p>
        Contact Cabinly if you are charged twice, charged the wrong amount, or
        see a charge you don’t recognize. Cabinly will review the payment,
        refund verified duplicates and overcharges, and explain the outcome.
        Refunds are issued through Square to the original payment method. You
        can contact your card issuer about a disputed charge.
      </p>
      <p>
        For cancellations, refunds, or payment disputes, email{" "}
        <a className="text-link" href={`mailto:${contactEmail}`}>
          {contactEmail}
        </a>
        . See also our{" "}
        <Link className="text-link" href="/privacy">
          privacy notice
        </Link>
        .
      </p>
    </article>
  );
}
