import Link from "next/link";
import { Breadcrumbs } from "@/components/layout";
import { contactEmail } from "@/data/content";
import { metadata as seo } from "@/lib/seo";

export const metadata = seo(
  "Contact Cabinly",
  "Contact Cabinly about Bumbly, booking requests, cancellations, refunds, and payment concerns.",
  "/contact",
);

export default function Page() {
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <div className="editorial">
        <h1>Contact Cabinly.</h1>
        <p className="page-intro">
          Email us with questions about Bumbly, a booking request, a
          cancellation, a refund, or a payment you don’t recognize.
        </p>
        <a className="button" href={`mailto:${contactEmail}`}>
          {contactEmail}
        </a>
        <h2>Planning a stay?</h2>
        <p>
          Choose dates on{" "}
          <Link className="text-link" href="/properties/bumbly#booking">
            Bumbly’s calendar
          </Link>{" "}
          to prepare an estimate and submit a request when online booking is
          available. Please keep card and bank details out of email.
        </p>
      </div>
    </div>
  );
}
