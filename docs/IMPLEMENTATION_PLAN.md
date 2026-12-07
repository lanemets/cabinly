# Implementation plan

1. Inspect repository and record architecture: empty repository; create a standard Next.js app without destructive changes.
2. Define typed, clearly disclosed preview data and a repository boundary.
3. Build hospitality design system, shell, homepage, catalog, property and destination pages, and information pages.
4. Implement local search, filters, accessible gallery, provider abstraction, demo safeguards, metadata, and indexing routes.
5. Add tests and run formatting, typecheck, lint, unit tests, production build, and desktop/mobile browser checks.
6. Document content operations, provider setup, environment configuration, and Vercel release gates.

## Current rollout

1. **Implemented and tested locally.** Bumbly’s public estimate and email request, plus the opt-in Postgres availability store, invitation form, non-overlapping holds, and Square outbox worker.
2. **Production schema applied and verified.** Hosted work still includes checking app-runtime connectivity, scoping Preview to an isolated database, and configuring the protected retry scheduler. See the [database guide](BOOKING_DATABASE.md).
3. **Pending with Square.** Configure Sandbox separately, run a synthetic invoice rehearsal, and complete live activation only after property details, policies, taxes, and the owner’s operational process are approved. See the [Square owner guide](SQUARE_INVOICES.md).
4. **Follow-up.** Add authenticated owner controls for real blocks and manual confirmation, or use an authorized operating procedure. The current owner calendar is local demonstration data. The [implementation state](IMPLEMENTATION_STATE.md) tracks validation and remaining decisions.
