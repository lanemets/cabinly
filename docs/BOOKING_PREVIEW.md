# Private booking preview

## Local access

Run `npm ci`, copy `.env.example` to `.env.local`, and run `npm run dev`. The dev command binds to loopback. Set `CABINLY_LOCAL_BYPASS=1` for password-free testing on that server, or set `CABINLY_PREVIEW_PASSWORD` and sign in as `guest` when prompted. Open http://127.0.0.1:3000/properties/deep-creek-cabin#booking.

Set `CABINLY_LOCAL_OWNER=1` and restart the loopback development server to open http://127.0.0.1:3000/owner/calendar. Owner changes persist in browser storage on that origin. You can block, unblock, or reset demonstration ranges. These edits affect only the owner preview and do not sync across devices, change guest quotes, or prevent double bookings. Quotes and completion are derived from URL dates and server configuration. No guest or reservation record is stored.

## Guest access before sharing

Generate a random password with `openssl rand -hex 32` and set it as the server-only `CABINLY_PREVIEW_PASSWORD`. The hosted app requires at least 24 characters and fails closed if the setting is missing or too short. Share the HTTPS URL and the credentials separately. Rotate the shared password to revoke access. Guest credentials grant no owner access. Both local flags are restricted to loopback development.

Before sharing, configure hosting-level deployment protection and rate limits for authentication failures across the entire site, including APIs and assets. Enforce HTTPS at the hosting boundary because HTTP Basic credentials are sent with requests. Exclude Authorization from logs and analytics and prevent shared caching of protected responses. Check direct URLs and assets anonymously on the intended host. Robots restrictions and noindex headers guide crawlers. The password gate controls guest access.

## Pricing and calendar

Edit `src/lib/preview/config.ts` for the Deep Creek Cabin. The preview opens December 10, 2026 in America/New_York, with a two-night minimum and non-refundable cancellation policy. The rate is $250 per night plus $30 cleaning per stay. Maryland sales tax (6%) and Garrett County accommodation tax (8%) each apply independently to accommodation and cleaning in the preview. Each tax rounds separately to the nearest cent. A two-night quote totals $604.20. Confirm the tax rates and cleaning-fee treatment for each jurisdiction before activation.

Configure actual owner-supplied blocks in `blockedDates` as `{ checkIn, checkOut }` strings in YYYY-MM-DD format. The end date is excluded, so a stay can check out at the start of a block. The baseline calendar contains no invented blocks. An eligible night is still unverified, and a quote creates neither a hold nor a reservation. Cabinly uses its own calendar without Airbnb or Vrbo synchronization. The demonstration listing has no preview pricing or checkout.

## Live activation

The ports in `src/lib/preview/integrations.ts` reject live actions. The reserved environment names in `.env.example` outline future server settings. Implement and verify the integrations together before exposing live checkout. Adding credentials alone leaves preview behavior in place.

1. Replace the configured calendar with a durable reservation and availability store, such as Postgres. Enforce overlapping-stay prevention atomically for reservations and temporary holds. Authenticate and authorize owner calendar operations. Block personal stays and outside bookings manually.
2. Create Stripe hosted Checkout sessions from server-validated holds and pricing. Coordinate hold expiration with payment-session expiration. Enter payout and bank details directly in Stripe.
3. Verify Stripe webhook signatures and make event processing idempotent. Confirm instantly after verified payment and a successful durable reservation write. Reconcile and recover payments if reservation confirmation fails. Implement authorized cancellation and refund workflows.
4. Send transactional emails after confirmation and support retries and delivery tracking. Configure the server-side owner recipient as `lanemets.vv@gmail.com` when the integration is activated.
5. Confirm tax registration, reporting, and remittance, property facts, and guest-facing policies before live activation.
