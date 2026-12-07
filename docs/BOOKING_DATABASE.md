# Booking database and Square invoice outbox

The owner connected the `cabinly-db` Supabase resource to Vercel project `bumbly/cabinly`. Vercel CLI confirmed the project and protected `POSTGRES_URL` and `POSTGRES_URL_NON_POOLING` variable names. Credentials were unavailable to the workspace. At verification, the existing variable was scoped to Preview and Production. Set Preview and Development to a separate database before enabling bookings there. Keep production credentials out of local and test environments.

## Production schema

The versioned [booking migration](../supabase/migrations/20261207000000_booking.sql) was applied to production `cabinly-db` on December 6, 2026, after a read-only check confirmed the schema was absent. Direct Postgres CLI verification confirmed both tables, row-level security on both, and the exclusion constraint on stays. The migration created a private `cabinly` schema with two tables:

- `stays` records guest holds, confirmed reservations, and owner blocks. A Postgres exclusion constraint rejects overlapping active date ranges for the same property. Checkout day is excluded from the occupied range.
- `invoice_jobs` holds durable work and the Square customer, order and invoice checkpoints. The hold and job commit together.

The database connection is server-only. Set `CABINLY_DATABASE_URL` for local or isolated test environments. The app falls back to `POSTGRES_URL` and then `STORAGE_POSTGRES_URL`. The Vercel project currently lists `POSTGRES_URL`. Use a pooled URL at runtime and restrict production setup and operational access to authorized owners.

To repeat the read-only table verification in the authorized SQL Editor, run:

```sql
select to_regclass('cabinly.stays') as stays,
       to_regclass('cabinly.invoice_jobs') as invoice_jobs;
```

## Enable record-only booking on Vercel

Deploy the updated checkout with `CABINLY_BOOKING_MODE=record`. The linked project's `POSTGRES_URL` is used unless an explicit `CABINLY_DATABASE_URL` is set. The form appears whenever record mode and the database connection are configured. Guests enter their email and an invitation code of at least six characters. If `CABINLY_BOOKING_INVITE` is set, it must match. Cabinly saves a hold in `cabinly.stays` and one parked job in `cabinly.invoice_jobs` in the same transaction. No Square credentials, worker secret, or scheduler are needed. The invoice ID stays empty. The job uses the existing sandbox classification and a `run_after` value of `infinity` so a Square worker will never claim it. The schema already in production supports this.

Use test dates outside real availability needs. A recorded hold blocks dates until an authorized operator releases or confirms it. Record-only mode has no scheduled expiry processing. Checkout never opens a mail app to submit a booking.

## Enable a sandbox rehearsal

Leave `CABINLY_BOOKING_MODE` empty to disable online requests. To test recording a stay and invoice job, use `sandbox`, a database URL, and an invitation of at least 24 characters in `CABINLY_BOOKING_INVITE`. To process jobs with Square Sandbox, also set `SQUARE_SANDBOX_ACCESS_TOKEN`, `SQUARE_SANDBOX_LOCATION_ID`, and a separate secret of at least 24 characters in `CABINLY_WORKER_SECRET`. The worker secret stays server-side. Use synthetic `@example.com` addresses in sandbox. Square Sandbox does not verify actual email delivery. See the [Square API walkthrough](https://developer.squareup.com/docs/invoices-api/walkthrough) and [sandbox limitations](https://developer.squareup.com/docs/devtools/sandbox/overview).

Submit a date range and a test email. Cabinly creates a 24-hour hold and writes the invoice job. With Square configured, the request attempts one job after responding. Otherwise, it leaves the job queued. Also schedule **authenticated POST requests** to `/api/internal/booking-invoices` with `Authorization: Bearer <CABINLY_WORKER_SECRET>` to recover unfinished work and expire holds. Each invocation handles one eligible job. A scheduler is required before enabling live mode, even if the initial request normally issues the invoice. Pass the worker secret in the authorization header. The scheduler has not been configured on Vercel.

The worker persists customer, order, and invoice IDs before advancing to the next Square operation. It reuses the same operation keys on retry. If a publish response is lost, it reads the saved invoice’s Square status before retrying. Each worker invocation leases an eligible job so another invocation can process other work without claiming the same job at the same time.

## Local validation

Run `npm run lint`, `npm run build`, `npm run typecheck`, `npm test`, and `npm run test:e2e -- --workers=2`. The two PostgreSQL integration tests require `CABINLY_TEST_DATABASE_URL` pointing to a fresh loopback database named `cabinly_test`. They apply the migration themselves. The first test submits concurrent requests for an overlapping range and checks that one hold and one outbox job commit. The second simulates a lost Square publish response and checks that there is one publish, then verifies cancellation precedes date release. Both passed on disposable Postgres. Separate desktop and mobile browser smoke checks exercised the enabled invitation flow with mocked Square.

## Owner reconciliation

Square publishes the invoice for email delivery. The reservation stays held until the owner verifies payment and confirms it. The worker checks expired holds, cancels unpaid invoices before freeing dates, and flags ambiguous payment states or five failed attempts with `needs_review`. The deadline is 24 hours from submission in the current code. Deadline expiry alone does not free inventory. Owners must check Square before resolving such jobs. A pending or partially paid invoice keeps its dates blocked.

There is no hosted owner dashboard for this stage. The existing browser-local calendar remains a demo. Record real owner blocks in the database and use an authenticated operational process for manual confirmation and cancellations. Protect customer records and never expose invoice URLs or guest data through the public availability interface.

Keep live mode disabled until the application can reach the production schema and the scheduler, Square activation, approved policies and taxes, and owner review process are ready. Live mode uses distinct `SQUARE_LIVE_ACCESS_TOKEN` and `SQUARE_LIVE_LOCATION_ID` settings. Applying the schema did not change Vercel environment settings or activate Square. The checkout shows estimates with online requests unavailable when booking configuration is absent. Deployment and live invoice processing are separate rollout steps.
