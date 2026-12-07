# Bumbly booking requests

## Guest flow

Bumbly is Cabinly’s only rental. The canonical listing is `/properties/bumbly` and the estimate and request page is `/checkout/bumbly`. Previous Deep Creek Cabin URLs redirect with their query strings. The demonstration listing has been removed.

Guests select dates and review a server-calculated estimate. With `CABINLY_BOOKING_MODE=record` and the database connection configured, **Request these dates** shows an email and invitation field and submits to Cabinly, which commits a stay hold and parked invoice job together. Invitation configuration is optional in record mode. Guests must enter at least six characters, and the value must match `CABINLY_BOOKING_INVITE` when it is set. Without record mode or a database connection, the site shows estimates with online requests disabled.

Once live payments are approved, the owner verifies availability, holds dates in the operational calendar, agrees dates and total, and privately sends a stay-specific Square invoice. The owner verifies payment in Square, records the booking, and emails separate confirmation. Square credentials enable the worker to process queued invoice jobs. Requests can be stored while invoice delivery is paused. Owner confirmation remains manual. See the [Square owner guide](SQUARE_INVOICES.md) and [booking database setup](BOOKING_DATABASE.md).

## Pricing and availability

Edit `src/lib/preview/config.ts` for Bumbly. Earliest eligible check-in is December 10, 2026 in America/New_York, with a two-night minimum. Proposed rates are $250 USD per night and $30 USD cleaning per stay. Each proposed tax applies independently to accommodation and cleaning and rounds separately to the nearest cent. The two-night example is $500.00 accommodation, $30.00 cleaning, $31.80 Maryland sales and use tax at 6%, and $42.40 Garrett County accommodation tax at 8%, for $604.20 USD. Confirm registration, rates, taxable fees, and reporting and remittance requirements before accepting payment.

Configured server blocks use half-open date ranges with checkout excluded. An eligible night may still be unavailable. The browser-local owner calendar is available only in opted-in loopback development. Set `CABINLY_LOCAL_OWNER=1` in `.env.local` and visit `http://127.0.0.1:3000/owner/calendar`. Local edits never affect guest quotes. In default mode, use a private operational calendar for real holds. In database-backed mode, record real holds, bookings, and owner blocks in Postgres so all Cabinly requests use the same inventory.

## Public site and owner setup

Run `npm ci`, then `npm run dev`. Guest routes, pricing, contact and policy pages are public. Noindex/nofollow and the absence of a sitemap keep the preview out of search discovery by design. These directives and an unlisted URL do not restrict access. Use the Vercel production URL designated for anonymous visitors and test signed out. See the [implementation state](IMPLEMENTATION_STATE.md) for launch blockers and completed checks.
