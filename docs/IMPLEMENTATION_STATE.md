# Cabinly implementation state

Updated December 6, 2026.

- **Guest flow:** Bumbly is the only listing. The public site offers date selection and a server-priced estimate. A server-side database connection automatically enables requests. Guests enter an email and an invitation code of at least six characters. A configured `CABINLY_BOOKING_INVITE` must match.
- **Automation:** Record mode stores a date hold and parked invoice job in one Postgres transaction. It does not call Square. The owner still reviews and confirms reservations separately.
- **Production:** The `cabinly-db` migration is applied. Both tables, the no-overlap constraint, and row-level security were verified. Booking code was pushed to `master`. Check Vercel Deployments to confirm production build status. Live invoicing remains disabled.

## Implemented

- Bumbly is the sole customer-facing listing. The owner provided its address, 2008 Bumble Bee Rd, Accident, Maryland, and support email, lanemets.vv@gmail.com. Sample capacity, rooms, amenities, and policies were removed. Remaining stock photography is labeled illustrative.
- `/properties/bumbly` is canonical. The old `deep-creek-cabin` listing, checkout, and quote paths redirect with their date queries. Removed demonstration paths return 404.
- `/checkout/bumbly` validates dates on the server and shows the itemized estimate. `/api/preview/quote/bumbly` exposes the same anonymous, read-only quote calculation. Two nights total $604.20 USD under the proposed rates and tax treatment.
- **Request these dates** submits to Cabinly, which saves the stay and invoice job together. The job is parked and Cabinly never calls Square in the default flow. See the [booking database guide](BOOKING_DATABASE.md#enable-record-only-booking-on-vercel).
- `/about`, `/contact`, `/faq`, `/terms`, and `/privacy` are public. Booking policies are labeled as drafts for owner review. The site retains noindex directives and omits a public sitemap. Those controls and an unlisted URL do not protect private information.
- `/admin` lists and deletes reservations after password sign-in. Deletion releases the dates and records a void outbox event. The worker simulates the Square action. Apply the new migration and configure the hosted admin password before deploying. See the [reservation admin setup](BOOKING_DATABASE.md#reservation-admin).
- `/owner/calendar` remains restricted to opted-in loopback development. Existing browser-local edits are preserved and do not affect guest quotes. Operational holds, guest correspondence, payment references, and confirmation belong in separate private records.

## Booking workflow

Guest selects dates, receives an estimate, and submits an invitation-backed request. The owner checks and holds dates in an operational calendar. After approval to accept payments, the owner agrees the dates, exact total, terms and deadline, privately sends a Square invoice, verifies the successful payment in Square, records the reservation, and sends a separate confirmation. The owner then updates the calendar. Handle refunds, errors, missed deadlines and disputes using the [Square owner guide](SQUARE_INVOICES.md).

## Configuration

- `src/data/content.ts` holds Bumbly’s listing and public contact. `src/lib/preview/config.ts` holds the opening date, stay minimum, timezone, pricing, tax rules, and optional configured blocks.
- `src/lib/preview/quote.ts` owns server pricing. `src/app/api/bookings/route.ts` validates the request and commits the stay and invoice job. Existing booking-provider boundaries remain available for future automation.
- `src/proxy.ts` and the owner page enforce private owner access. Set `CABINLY_LOCAL_OWNER=1` only when using the local calendar. Set `NEXT_PUBLIC_SITE_URL` to the real production origin. The manual workflow needs no Square application keys or webhook secrets.

## Database-backed booking work

- The owner connected the Supabase resource `cabinly-db` to Vercel. CLI inspection verified the `bumbly/cabinly` project and found protected `POSTGRES_URL` and `POSTGRES_URL_NON_POOLING` variables scoped to Preview and Production. The local checkout is linked to that project. On December 6, 2026, the booking migration ran over a direct authorized connection to production `cabinly-db`. Preflight confirmed the schema was absent. Verification confirmed both tables, row-level security on both, and the no-overlap constraint on `cabinly.stays`. The connection credential was used in memory for the migration only.
- The opt-in mode wires quote and calendar reads to the database, with a server-authoritative submission that atomically holds dates and queues one invoice job. The worker persists Square checkpoints and retries with stable keys. Expiry releases dates only after a safe Square outcome. Square calls were mocked for automated tests. The disposable PostgreSQL run passed all 29 tests, including concurrent holds and recovery after a lost Square publish response. The opt-in request form also passed desktop and mobile smoke checks against disposable Postgres and mocked Square.
- Before accepting guest requests, verify the deployment has the production database connection. Keep Preview and Development settings isolated. Set up the private owner confirmation process before taking payments. When the database is configured, the form is visible and there is no email-compose fallback.

## Owner checklist

1. Confirm the full legal name of the individual operator for the final public terms and use the applicable business profile in Square. The owner reports sole proprietorship, no separate LLC or registered business name, and Bumbly listed in Garrett County tax records. If both people jointly operate the business, confirm the appropriate registration/account structure with an adviser. Enter identity, tax and bank details directly in Square.
2. Supply actual property photos, an accurate house description, authorized occupancy, beds and baths, confirmed amenities and accessibility, arrival and departure details, and house rules. Confirm applicable rental authorization with Garrett County and whether a Maryland trade-name filing is needed. The county tax record alone does not establish licensing or trade-name status.
3. Confirm Maryland and Garrett County registrations, rates, taxable fees, filing and remittance with the relevant authorities or tax adviser. Approve cancellation exceptions, refunds, dispute handling, terms, and privacy practices and publish the reviewed policies under the actual operator identity.
4. The owner reports creating a Square account. Complete or verify activation, link the payout account, set business and receipt details, give each operator separate access as appropriate, and enable two-factor authentication. Rehearse the workflow with an unsent draft invoice.
5. Deploy the reviewed site to HTTPS and use a Vercel production URL that loads signed out. Provide the site URL if Square requests it. Keep live collection closed until the owner has completed the requirements. Do not add a public payment link, put guest details in public URLs or logs, or represent invoice payment as reservation confirmation.

## Validation

- `npm run lint`, `npm run typecheck`, and `npm run build` passed.
- `npm test` passed all 26 unit tests. Coverage includes single-property data, pricing, opening date, minimum stay, timezone and overlap handling, disabled live adapters, and local owner access.
- `npm run test:e2e -- --workers=2` passed all 24 Playwright tests across desktop Chromium and iPhone-sized Chromium. Tests cover anonymous review pages, owner-route restrictions, redirects, removed listings, keyboard date selection, the disabled booking state and exact quote amounts.
- Inspected desktop and mobile property and request captures in `test-results`. Automated tests cover the disabled checkout and verify that record mode saves both rows without calling Square. Booking form update `c530686` passed unit tests, lint, typecheck, and production build, then was pushed to `master`. Confirm the corresponding Vercel production deployment before relying on the live form. Square setup and live payments remain pending.

## Changed areas and handoff

Listing data, discovery UI, request/quote code, policy and contact pages, route compatibility, and unit and browser coverage were updated. README, booking and design notes, this handoff, and the Square owner guide describe the new flow. The supplied implementation prompt and pre-existing local changes were preserved. The [database guide](BOOKING_DATABASE.md) records the schema and activation steps. The [Square owner guide](SQUARE_INVOICES.md) covers the manual fallback and invoice handling.
