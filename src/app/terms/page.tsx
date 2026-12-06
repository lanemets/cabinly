import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Terms of use",
  "Terms for browsing the Cabinly preview. Booking policies will be supplied before reservations open.",
  "/terms",
);
export default function Page() {
  return (
    <article className="shell page-space editorial">
      <p className="eyebrow">TERMS · PREVIEW NOTICE</p>
      <h1>A few ground rules.</h1>
      <p>
        Updated November 1, 2026. These preview terms require operator and legal
        review before public launch.
      </p>
      <h2>Preview content</h2>
      <p>
        This website presents sample rental content. Images are illustrative.
        Capacities, amenities, sleeping arrangements, and rules are not
        verified. The demonstration property is not a real offer to rent. Do not
        rely on preview information to make travel arrangements.
      </p>
      <h2>No reservations on this preview</h2>
      <p>
        Search results do not establish availability. No payment, booking
        confirmation, or rental agreement is created by using this website.
      </p>
      <h2>Future booking terms</h2>
      <p>
        After activation, the configured booking provider will present current
        rates, fees, taxes, availability, cancellation rules, house rules, and
        rental terms before confirmation. Those property-specific terms govern
        the reservation.
      </p>
      <h2>Responsible use</h2>
      <p>
        Use this site lawfully and do not attempt to interfere with its
        operation. External resources may have separate terms.
      </p>
      <h2>Operator details</h2>
      <p>
        The business identity, verified contact, jurisdiction, and final rental
        and website policies must be added before launch. See our contact page
        for current status.
      </p>
    </article>
  );
}
