# Cabinly

Extraordinary stays. Unforgettable experiences.

Cabinly is a boutique vacation rental website for Bumbly in Accident, Maryland. Guests can select dates, see a server-calculated USD estimate, and email a booking request. The site retains the editorial experience and destination guides and supports adding verified listings later.

## Requirements and local use

Node **22 LTS** required (Next.js requires >=20.9; current test tooling needs >=22.12). npm and internet access for initial installation.

```sh
node --version # must be v22.12 or later; use nvm install && nvm use if available
npm ci
cp .env.example .env.local
npm run dev
```

Open http://127.0.0.1:3000/properties/bumbly#booking. To open the local owner calendar, set `CABINLY_LOCAL_OWNER=1` in `.env.local`, restart the dev server, and visit http://127.0.0.1:3000/owner/calendar.

See the [booking guide](docs/BOOKING_PREVIEW.md), [Square owner setup](docs/SQUARE_INVOICES.md), and [implementation state](docs/IMPLEMENTATION_STATE.md). See the [booking database guide](docs/BOOKING_DATABASE.md) for setup and [reservation administration](docs/BOOKING_DATABASE.md#reservation-admin) for deleting stays. Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin for canonical links.

```sh
npm run build
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

Playwright starts an isolated production server on port 3100; build first. Desktop and mobile projects run the smoke suite. Do not use a conflicting server. If your machine only has Node 18, install Node 22 before running these commands.

## Content operations

Edit `src/data/content.ts` using types from `src/types/index.ts`.

- Add a destination with unique id/slug, regional guide copy, image/alt text, and SEO title/description.
- Add a Property with unique id/slug and an existing destinationId. Supply every required field. Reuse the repository functions in `src/lib/properties.ts`, not direct storage access in new pages.
- Replace files under `public/images` with owned/licensed photographs; update image records and descriptive alt text. Property images are stock illustrations and do not depict verified rentals. The credited destination image depicts Deep Creek Lake State Park.
- Update amenities, capacity, beds, sleeping arrangements, descriptions, check-in/out, and rules only from verified operator information.
- Bumbly remains in the `preview` content state until the owner verifies its description, facts, and photos. Publishing verified details and enabling search indexing are separate decisions.
- Edit data-driven metadata alongside copy. Destination pages render a real breadcrumb schema; do not add ratings, offers, or addresses without factual support.

## Booking and marketing

Bumbly’s request form appears automatically when the server has a Postgres connection. It accepts an email and an invitation code of at least six characters, then atomically saves a stay hold and invoice job. Jobs are parked by default. Set `CABINLY_INVOICING_ENABLED=true` and configure the Square Sandbox token and location to issue test invoices. Live invoicing requires explicitly setting `CABINLY_SQUARE_INVOICE_ENV=live` and configuring live credentials. `CABINLY_BOOKING_INVITE` is optional when invoicing is disabled or uses Square Sandbox. If configured, guests must enter the matching code. The booking schema is verified on production Supabase. The owner confirms stays separately. See [database-backed booking](docs/BOOKING_DATABASE.md) for setup and deployment notes.

Newsletter validates email/explicit consent but intentionally sends/stores nothing and displays that status. Analytics scripts are disabled. A local `cabinly:analytics` event provides booking-click and property-view seams; a future GA4 listener must be consent-gated and must never send guest data. Property-view events also stay local until real analytics activation. Search preferences/UTMs can remain in landing URLs, but there is no fabricated attribution pipeline. Verify Search Console via domain DNS or operator-provided verification metadata. No Google Vacation Rentals eligibility is claimed.

## Photography

Illustrative Unsplash assets downloaded from images.unsplash.com: photo-1449158743715-0a90ebb6d2d8 (hero/cabin), photo-1600210492486-724fe5c67fb0 (interior), photo-1611892440504-42a792e24d32 (bedroom), photo-1510798831971-661eb04b3739 (illustrative landscape). Replace with verified property/destination photography before launch; confirm applicable asset rights and attribution.

Destination photograph: [Deep Creek Lake State Park in Maryland](https://commons.wikimedia.org/wiki/File:Deep_Creek_Lake_State_Park_in_Maryland.jpg), Nicolas Raymond / freestock.ca, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), cropped responsively for display. Attribution is displayed on every page using it.

## Validation

Vitest covers quote totals, date validation, timezone boundaries, overlapping blocks, access rules, and disabled integrations. Playwright covers anonymous guest access, owner route restrictions, search-to-checkout date carry-through, keyboard operation, and desktop and mobile layouts. Checkout screenshots are written to `test-results`.

Install with Node 22 active in your terminal. `.npmrc` rejects unsupported runtimes before npm can silently skip required native dependencies. If dependencies were previously installed under Node 18, activate Node 22 and run `npm install --include=optional`, then restart `npm run dev`.

Brand positioning, visual tokens, photography safeguards, and responsive design guidance are documented in [DESIGN.md](docs/DESIGN.md). The identity supports distinctive vacation homes across the US, independent of architectural style or price point.

## Experience-led discovery

The current creative direction is **The art of getting away**: “Some places stay with you.” See [creative direction](docs/CREATIVE_DIRECTION.md) and [design system](docs/DESIGN.md).

Four experience records in `src/data/experiences.ts` power `/experiences` and its four landing pages. To associate a property, add `{ experienceId, status: 'pending' }` to its `experiences` array. Only an operator-verified listing (`contentStatus: 'verified'`) with a verified association and written `evidence` can appear in matching results. Verify the entire listing, actual photos, policies, and location before publishing it; this status can be used for property indexing at a future public launch. Booking configuration/activation is a separate requirement. Bumbly has no verified experience associations.

Additional illustrative photography from Unsplash: photo-1441974231531-c6227db76b6e (forest), photo-1442512595331-e89e73853f31 (coffee), photo-1414235077428-338989a2e8c0 (dining). These assets illustrate editorial concepts and do not depict included services or verified property facilities.
