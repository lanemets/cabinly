# Architecture

Cabinly uses Next.js App Router, React Server Components, strict TypeScript, Tailwind CSS, Lucide, and shadcn-compatible Button / Radix Dialog primitives. A server-side database connection automatically enables booking requests. The form does not require an invitation secret. A submitted invitation must be at least six characters, and must match `CABINLY_BOOKING_INVITE` when configured. The default flow saves private Postgres data and parks invoice jobs without calling Square.

## Content and routes

`src/types` defines Property, Destination, Amenity, PropertyImage, SleepingArrangement, BookingConfiguration, and SEO. `src/data/content.ts` holds typed records. `src/lib/properties.ts` is the repository boundary: replace these functions with a CMS/database implementation later. Local filtering is sufficient for 1–50 properties. All requested public routes are implemented, with generated property/destination params and unknown-slug 404s.

Guest content is rendered on the server and available without credentials. Catalog state, search navigation, gallery, newsletter preview, and booking interactions are small client islands. Static images are local and served through next/image. System fonts avoid runtime font requests. Layout reserves image space and uses responsive sizes.

## Booking

UI consumes a discriminated BookingAction, resolved by a provider adapter. Demo configuration fails closed, with no availability or payment claims. Hosted HTTPS links are supported for Hospitable and OwnerRez. OwnerRez widget support is isolated in the BookingWidget. Hospitable's current loader requires account-generated code; no speculative SDK or script attributes are supplied. Bumbly uses the request adapter. The same server quote service validates property-local dates and prices in both booking modes. With Postgres configured, guest availability reads active holds, reservations, and blocks. Checkout commits a hold and an invoice job in one transaction. Jobs remain parked unless the server-side `CABINLY_INVOICING_ENABLED` flag is `true` and the matching Square settings are configured. The Square environment defaults to Sandbox. Live invoicing requires `CABINLY_SQUARE_INVOICE_ENV=live`. The worker checkpoints each Square operation and reconciles invoice state before releasing expired dates. The owner still verifies payment and confirms the reservation separately. See [Booking database](BOOKING_DATABASE.md) and [PMS integration](PMS_INTEGRATION.md).

The password-protected `/admin` page manages reservations. Deletion removes the stay and its invoice job in one transaction and inserts an invoice void job that retains the Square invoice reference. Removing the stay releases its calendar hold. The outbox worker records a simulated outcome, and the retained event prevents replaying a deleted booking request. See the [reservation admin setup](BOOKING_DATABASE.md#reservation-admin).

## SEO and privacy

The metadata helper supplies canonical, Open Graph, and Twitter data. Preview responses carry noindex/nofollow headers, robots.txt disallows crawling, and the public sitemap helper is retained for future activation. Proxy restricts owner routes to explicitly enabled loopback development. Destination breadcrumb JSON-LD reflects actual navigation.

No analytics SDK is loaded. The event seam emits only booking/property-view event type and property ID locally; nothing is transmitted. Search dates stay in URLs and never become availability assertions. Newsletter preview validates explicit consent but never stores or sends input. A future consented analytics/provider layer must define consent, retention, and unsubscribe handling.

## Verification

Vitest covers content integrity, filtering, and safe booking actions. Playwright covers routes, search, filtering, CTA behavior, newsletter disclosure, mobile navigation, layout, and keyboard gallery interactions. Production build, lint, and strict type checking are required. Security headers reduce content-sniffing and browser permission exposure. A provider-specific CSP must be verified after real widget activation.

## Experience-first discovery

`src/data/experiences.ts` adds four editorial categories behind a small repository module. `/experiences` and `/experiences/[slug]` are server-rendered, generated routes with unique metadata and breadcrumb JSON-LD. The retained public sitemap helper includes experience routes for a future public launch. Property associations are many-to-many arrays and require verified listing status plus per-association status/evidence; samples never appear as verified matches. Property content and PMS contracts stay otherwise unchanged. Verified content may be eligible for indexing at a future public launch. See DESIGN.md and CREATIVE_DIRECTION.md.
