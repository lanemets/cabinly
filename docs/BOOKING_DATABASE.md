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

## Automatic invoicing on Vercel

Set the server-side Vercel environment variable `CABINLY_INVOICING_ENABLED` to `true` to enable automatic invoicing. Leave it unset or set it to `false` to save reservations with invoicing disabled. Add the variable to the intended Vercel environment and redeploy after changing it. The invoice worker entry point also checks this setting before processing jobs. Jobs parked while invoicing was disabled stay parked when the flag is enabled.

The linked project's `POSTGRES_URL` is used unless an explicit `CABINLY_DATABASE_URL` is set. When a server-side database connection is available, the form appears automatically. Guests enter their email and an invitation code of at least six characters. If `CABINLY_BOOKING_INVITE` is set, it must match. With invoicing disabled, Cabinly saves a hold in `cabinly.stays` and one parked job in `cabinly.invoice_jobs` in the same transaction. No Square credentials, worker secret, or scheduler are needed. The invoice ID stays empty. The job uses the existing sandbox classification and a `run_after` value of `infinity` so a Square worker will never claim it.

Use test dates outside real availability needs. A recorded hold blocks dates until an authorized operator releases or confirms it. Holds with parked invoice jobs have no scheduled expiry processing. Checkout never opens a mail app to submit a booking.

For live invoicing, set `CABINLY_SQUARE_INVOICE_ENV=live` and provide `SQUARE_LIVE_ACCESS_TOKEN` and `SQUARE_LIVE_LOCATION_ID` in Production. Live invoicing also requires separate values of at least 24 characters for `CABINLY_BOOKING_INVITE` and `CABINLY_WORKER_SECRET`.

## Enable a sandbox rehearsal

For Sandbox invoices, set `CABINLY_INVOICING_ENABLED=true`, `SQUARE_SANDBOX_ACCESS_TOKEN`, and `SQUARE_SANDBOX_LOCATION_ID`. Square defaults to Sandbox when `CABINLY_SQUARE_INVOICE_ENV` is unset or blank. Existing explicit `sandbox` values also work. The existing Postgres connection can be used for Sandbox checkout. Bookings still write to the database configured for that deployment. In Sandbox, `CABINLY_BOOKING_INVITE` is optional and `CABINLY_WORKER_SECRET` is needed only to call the retry endpoint. Use a synthetic `@example.com` guest address. Square's sandbox dashboard does not send emails or generate customer receipts. See the [Square Sandbox overview](https://developer.squareup.com/docs/devtools/sandbox/overview) and [invoice publishing guide](https://developer.squareup.com/docs/invoices-api/walkthrough).

Submit a date range and a test email. Cabinly creates a 24-hour hold and writes the invoice job. With automatic invoicing enabled and configured, the request attempts one job after responding. Requests made while invoicing is disabled park their jobs. To enable retries and expiry processing, schedule **authenticated POST requests** to `/api/internal/booking-invoices` with `Authorization: Bearer <CABINLY_WORKER_SECRET>` to recover unfinished work and expire holds. Each invocation handles one eligible job. A scheduler is required before enabling live mode, even if the initial request normally issues the invoice. Pass the worker secret in the authorization header. The scheduler has not been configured on Vercel.

The worker persists customer, order, and invoice IDs before advancing to the next Square operation. It reuses the same operation keys on retry. If a publish response is lost, it reads the saved invoice’s Square status before retrying. Each worker invocation leases an eligible job so another invocation can process other work without claiming the same job at the same time.

## Local validation

Run `npm run lint`, `npm run build`, `npm run typecheck`, `npm test`, and `npm run test:e2e -- --workers=2`. To include PostgreSQL coverage, point `CABINLY_TEST_DATABASE_URL` to a fresh loopback database named `cabinly_test` or `cabinly_test_<suffix>`. The suite applies both migrations and checks booking conflicts, outbox processing, and reservation deletion.

## Reservation admin

Apply the [reservation deletion migration](../supabase/migrations/20261207010000_reservation_deletion.sql) to the booking database before deleting reservations. Visit `/admin` and sign in as `admin`. For hosted deployments, set `CABINLY_ADMIN_PASSWORD` to the password you want to use. Sign-in requires an exact match. Loopback development accepts `admin/admin` when the password is unset.

Select **Delete** and then **Confirm deletion** next to a reservation. Cabinly deletes the stay and invoice job together and saves an event in `cabinly.invoice_void_jobs`. The calendar reads the updated availability immediately. A reservation with an active invoice worker lease can be retried after the lease clears.

The void worker runs after the deletion response and records a simulated outcome for reservations with an invoice. An authenticated `POST /api/internal/invoice-voids` with `Authorization: Bearer <CABINLY_WORKER_SECRET>` retries any pending events. Handle existing Square invoices separately while the adapter is a no-op.

## Owner reconciliation

Square publishes the invoice for email delivery. The reservation stays held until the owner verifies payment and confirms it. The worker checks expired holds, cancels unpaid invoices before freeing dates, and flags ambiguous payment states or five failed attempts with `needs_review`. The deadline is 24 hours from submission in the current code. Deadline expiry alone does not free inventory. Owners must check Square before resolving such jobs. A pending or partially paid invoice keeps its dates blocked.

Verify payment in the Square Dashboard, then select **Confirm reservation** on the held stay in Cabinly. This changes the reservation to `confirmed` and keeps its dates blocked. The admin reads stored invoice references and makes no requests to Square when confirming or deleting a reservation. Use **Delete** for unconfirmed reservations after resolving any outstanding invoice in Square.

Keep live mode disabled until the application can reach the production schema and the scheduler, Square activation, approved policies and taxes, and owner review process are ready. Live mode uses distinct `SQUARE_LIVE_ACCESS_TOKEN` and `SQUARE_LIVE_LOCATION_ID` settings. Applying the schema did not change Vercel environment settings or activate Square. The checkout shows estimates with online requests unavailable when booking configuration is absent. Deployment and live invoice processing are separate rollout steps.
