# Implementation plan

1. Inspect repository and record architecture: empty repository; create a standard Next.js app without destructive changes.
2. Define typed, clearly disclosed preview data and a repository boundary.
3. Build hospitality design system, shell, homepage, catalog, property and destination pages, and information pages.
4. Implement local search, filters, accessible gallery, provider abstraction, demo safeguards, metadata, and indexing routes.
5. Add tests and run formatting, typecheck, lint, unit tests, production build, and desktop/mobile browser checks.
6. Document content operations, provider setup, environment configuration, and Vercel release gates.

The [private booking preview](BOOKING_PREVIEW.md) adds server-side quotes, a protected guest checkout, and a local owner calendar. Live activation requires verified content and operator information, durable inventory, verified payments, owner authentication, and transactional email.
