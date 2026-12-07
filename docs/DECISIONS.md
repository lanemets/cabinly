# Decisions

- Use current stable npm Next.js rather than pinning an old scaffold; retain exact resolved dependencies in package-lock.json. Node 22 recommended; system Node 18 cannot run this stack.
- Keep content local and typed. A small repository layer provides the future CMS boundary without adding operational cost today.
- Use native date fields and semantic disclosure elements for lightweight search/navigation/FAQ. Radix Dialog handles gallery focus trapping, Escape, and focus restoration.
- Use shadcn-style local Button source, Tailwind v4, and custom CSS for a distinctive hospitality layout. No remote font dependency.
- A party-size search does not check dates. Dates carry through catalog links, and providers remain the source of truth. Do not invent query parameter mappings; copy dates into a verified provider flow until officially supported mappings are confirmed.
- Preview capacities/amenities are necessary to demonstrate filtering, but are disclosed near cards, filters, and details. The second property is explicitly a demonstration.
- Do not index unverified property records. Destination guide pages can be indexed after operator review. No LodgingBusiness/VacationRental structured data until actual identity/location/details are verified.
- No fake contact endpoint, newsletter persistence, booking success, nightly rate, discount, or guest review.
- Analytics are off; the event seam is intentionally local. A real vendor implementation requires a consent flow and must avoid guest identifiers and itinerary data.
- Stock photographs are illustrative, not evidence of a rental's facilities or location. Replace before launch.

- Use the supported webpack builder for dev/production. Turbopack retained a failed native CSS module evaluation after the environment’s interrupted install; webpack compiled successfully. This does not change routing or deployment behavior.
- Explicit optional macOS native bindings work around npm 8 skipping modern engine dependencies when installation begins under system Node 18. Other platforms skip these optional packages and use their normal transitive platform bindings. Use Node 22 for fresh installs.

- Brand refinement: “Exceptional stays. Beautiful places.” uses a typographic identity, charcoal/ivory palette, full-width contemporary interior study, and editorial layouts. Existing property photos and demo safeguards remain unchanged. See DESIGN.md. E2E uses port 3100 so an active local dev preview can remain on port 3000.

- Experiential redesign (November 2, 2026): “Some places stay with you” leads a cinematic, experience-first narrative. Typed experience pages and evidence-gated property associations extend the repository pattern; no booking engine or external service was introduced. Preview properties retain noindex and unconfigured PMS states. Practical catalog filters remain; only editorial collection cards minimize metadata.

## Booking decisions (December 6, 2026)

- Bumbly is the only listing. Guest pages are public and carry noindex directives. Invitation codes protect the automated booking submission when enabled.
- Square Invoices is the billing provider. The owner verifies payment and confirms the booking separately. A payment receipt records payment only.
- PostgreSQL enforces non-overlapping holds, owner blocks, and confirmed bookings. A transactional outbox keeps invoice work recoverable, with stable Square idempotency keys and stored checkpoints.
- Owner blocks and bookings from outside Cabinly must be recorded in the authoritative calendar before the automated flow is used. The browser-local owner calendar is for demonstration.
- The database and invoice flow stays opt-in. Validate it with disposable or isolated Postgres and Square Sandbox before applying production settings. [Implementation state](IMPLEMENTATION_STATE.md)
