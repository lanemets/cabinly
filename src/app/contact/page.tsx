import { Breadcrumbs } from "@/components/layout";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Contact Cabinly",
  "Questions about a future Cabinly stay? Find our contact information and booking status.",
  "/contact",
);
export default function Page() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const valid = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <div className="editorial">
        <p className="eyebrow">LET’S MAKE IT PERSONAL</p>
        <h1>
          A good stay starts
          <br />
          with a conversation.
        </h1>
        <p className="page-intro">
          Questions about a property or planning a future getaway? We’d love to
          help once our contact channel is open.
        </p>
        {valid ? (
          <a className="button" href={"mailto:" + email}>
            Email Cabinly ↗
          </a>
        ) : (
          <div className="notice">
            <h2>Contact details coming soon.</h2>
            <p>
              The operator has not yet provided a verified email address or
              phone number. There is no monitored contact form in this preview.
            </p>
          </div>
        )}
        <h2>Already have a reservation?</h2>
        <p>
          Use the contact details in your booking provider’s confirmation. This
          preview cannot look up, change, or cancel reservations.
        </p>
      </div>
    </div>
  );
}
