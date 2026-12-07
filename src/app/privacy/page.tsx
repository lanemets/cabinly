import { contactEmail } from "@/data/content";
import { metadata as seo } from "@/lib/seo";

export const metadata = seo(
  "Cabinly privacy notice",
  "How Cabinly handles date estimates, online booking requests, and future Square payments.",
  "/privacy",
);

export default function Page() {
  return (
    <article className="shell page-space editorial">
      <h1>Privacy notice.</h1>
      <p className="notice">
        This notice describes the current site. The owner will review it before
        payments open.
      </p>
      <h2>Browsing and estimates</h2>
      <p>
        Selected dates appear in the quote URL. Hosting services may log
        ordinary request information. The quote page requires no guest identity,
        payment details, or account. There is no visitor analytics integration.
        The newsletter demo does not send or save submissions.
      </p>
      <h2>Booking requests</h2>
      <p>
        When you submit an online booking request, Cabinly stores your email
        address, requested dates, and the estimate in its booking database.
        Cabinly uses the message to respond and coordinate your request. Guest
        correspondence and booking records are kept outside the public website.
        Please leave card details and identity documents out of email.
      </p>
      <h2>Future Square payments</h2>
      <p>
        When payments open, Square’s hosted invoice page will collect and
        process payment details. Cabinly will use payment records to reconcile
        bookings, handle refunds and disputes, and meet recordkeeping
        obligations.
      </p>
      <p>
        For privacy questions or requests, email{" "}
        <a className="text-link" href={`mailto:${contactEmail}`}>
          {contactEmail}
        </a>
        .
      </p>
    </article>
  );
}
