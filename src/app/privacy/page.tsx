import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Privacy",
  "How the Cabinly preview handles browsing, newsletter input, and third-party booking links.",
  "/privacy",
);
export default function Page() {
  return (
    <article className="shell page-space editorial">
      <p className="eyebrow">PRIVACY · PREVIEW NOTICE</p>
      <h1>Your privacy matters.</h1>
      <p>
        Updated November 1, 2026. This notice describes this preview and must be
        reviewed with the operator’s legal identity, contact details, and
        configured services before launch.
      </p>
      <h2>Information in this preview</h2>
      <p>
        There is no reservation database, payment form, or active email
        marketing service. Newsletter input is not sent or saved. Search
        preferences remain in page URLs; do not put personal or sensitive
        information in them.
      </p>
      <h2>Hosting and analytics</h2>
      <p>
        No third-party analytics scripts or marketing cookies are enabled by
        default. A hosting provider may process ordinary request information
        such as IP address and browser details for delivery and security. The
        operator must document the selected provider’s retention and privacy
        practices before launch.
      </p>
      <h2>Booking partners</h2>
      <p>
        If a booking link or widget is enabled, that provider will process
        booking and payment information under its own terms and privacy notice.
        Review those notices before submitting personal information.
      </p>
      <h2>Marketing and your choices</h2>
      <p>
        Future newsletter signup requires explicit consent and an unsubscribe
        mechanism. Marketing tracking must stay disabled until the relevant
        consent and privacy requirements are implemented.
      </p>
      <h2>Contact and requests</h2>
      <p>
        A verified privacy contact and applicable access, correction, deletion,
        and retention procedures must be published before personal information
        is collected. See the contact page for current channel status.
      </p>
    </article>
  );
}
