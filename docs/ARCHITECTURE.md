# Architecture

Cabinly uses Next.js App Router, React Server Components, strict TypeScript, Tailwind CSS, Lucide, and shadcn-compatible Button / Radix Dialog primitives. Deploy as a standard Next.js application on Vercel. No database, authentication, reservation engine, or payment endpoints.

## Content and routes

`src/types` defines Property, Destination, Amenity, PropertyImage, SleepingArrangement, BookingConfiguration, and SEO. `src/data/content.ts` holds typed records. `src/lib/properties.ts` is the repository boundary: replace these functions with a CMS/database implementation later. Local filtering is sufficient for 1–50 properties. All requested public routes are implemented, with generated property/destination params and unknown-slug 404s.

Guest content is rendered on the server behind the private access gate. Catalog state, search navigation, gallery, newsletter preview, and booking interactions are small client islands. Static images are local and served through next/image. System fonts avoid runtime font requests. Layout reserves image space and uses responsive sizes.

## Booking

UI consumes a discriminated BookingAction, resolved by a provider adapter. Demo configuration fails closed, with no availability or payment claims. Hosted HTTPS links are supported for Hospitable and OwnerRez. OwnerRez widget support is isolated in the BookingWidget. Hospitable's current loader requires account-generated code; no speculative SDK or script attributes are supplied. The Deep Creek Cabin uses the preview adapter. Its quote service validates property-local date ranges and reads calendar blocks through an availability interface. See [Booking preview](BOOKING_PREVIEW.md) and [PMS integration](PMS_INTEGRATION.md).

## SEO and privacy

The metadata helper supplies canonical, Open Graph, and Twitter data. Preview responses carry noindex/nofollow headers, robots.txt disallows crawling, and the public sitemap helper is retained for future activation. The server-side guest gate protects pages, APIs, and assets. Destination breadcrumb JSON-LD reflects actual navigation.

No analytics SDK is loaded. The event seam emits only booking/property-view event type and property ID locally; nothing is transmitted. Search dates stay in URLs and never become availability assertions. Newsletter preview validates explicit consent but never stores or sends input. A future consented analytics/provider layer must define consent, retention, and unsubscribe handling.

## Verification

Vitest covers content integrity, filtering, and safe booking actions. Playwright covers routes, search, filtering, CTA behavior, newsletter disclosure, mobile navigation, layout, and keyboard gallery interactions. Production build, lint, and strict type checking are required. Security headers reduce content-sniffing and browser permission exposure. A provider-specific CSP must be verified after real widget activation.

## Experience-first discovery

`src/data/experiences.ts` adds four editorial categories behind a small repository module. `/experiences` and `/experiences/[slug]` are server-rendered, generated routes with unique metadata and breadcrumb JSON-LD. The retained public sitemap helper includes experience routes for a future public launch. Property associations are many-to-many arrays and require verified listing status plus per-association status/evidence; samples never appear as verified matches. Property content and PMS contracts stay otherwise unchanged. Verified content may be eligible for indexing at a future public launch. See DESIGN.md and CREATIVE_DIRECTION.md.
