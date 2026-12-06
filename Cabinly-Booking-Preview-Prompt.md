# Cabinly — Private Booking Preview Implementation Prompt

Implement a private booking preview for the existing Cabinly application.

Inspect the repository and AGENTS.md first. Preserve the existing Next.js architecture, visual identity, property discovery, experience pages, accessibility, and booking-provider abstraction.

Build the working feature—not just a plan. However, do not create real reservations, accept payments, send emails, provision external services, or deploy anything.

## Business configuration

For the first Deep Creek Lake property:

- Currency: USD
- Nightly rate: $250
- Cleaning fee: $30 once per stay
- Minimum stay: 2 nights
- First eligible check-in date: December 10, 2026
- Property timezone: America/New_York
- Cancellation policy: non-refundable
- Intended future behavior: instant confirmation after verified successful payment
- Owner notification email: lanemets.vv@gmail.com
- Availability source: Cabinly’s own calendar
- No Airbnb/Vrbo synchronization

Do not apply these prices to the demonstration property or make it bookable.

Do not invent maximum occupancy, check-in/out times, blocked dates, amenities, or other property facts. Existing sample information must remain clearly labeled until verified.

## Checkout pricing

Show separate line items for:

1. Accommodation: number of nights × $250
2. Cleaning: $30
3. Maryland sales tax: 6%
4. Garrett County accommodation tax: 8%
5. Total

Keep tax rates and taxable components independently configurable. For this preview, calculate both taxes on accommodation plus cleaning, explicitly documenting that this fee-tax treatment must be confirmed before live activation.

Do not compound the taxes.

Example:

- 2 nights: $500
- Cleaning: $30
- Taxable subtotal: $530
- Maryland tax: $31.80
- Garrett County tax: $42.40
- Total: $604.20

Use integer cents and deliberate rounding. Validate dates, night counts, and pricing on the server. Never trust a total submitted by the browser.

Display the full total before any payment-related action. Do not add an Airbnb service-fee tax or personal income tax.

## Booking preview flow

Implement:

1. Date selection on the property page.
2. Validation of the opening date, minimum stay, and check-out after check-in.
3. A calendar that distinguishes eligible dates, configured blocked dates, and unknown/unverified availability.
4. A responsive checkout preview with dates, pricing breakdown, policy, and clearly labeled preview state.
5. A clear indication that payment and reservation services are not connected.
6. An honest end state such as “Preview complete—no reservation created.”

Do not display “Booking confirmed,” issue a real confirmation number, mark a payment successful, or claim dates have been reserved.

Do not collect card details. Avoid collecting unnecessary guest personal information while integrations are disconnected.

Preserve dates when navigating from search/property pages into checkout.

A quoted date range is not a reservation or a temporary hold. Make that distinction clear.

## Owner calendar preview

Provide a simple owner calendar preview for blocking and unblocking date ranges.

Since accounts and a database will be connected later:

- Local-only calendar edits may use browser storage.
- Label them clearly as local demonstration data.
- Explain that they do not synchronize across devices or prevent real double bookings.
- Provide a reset action.
- Never represent local calendar edits as durable reservations.
- Guest invitation access must not confer owner privileges. If owner access cannot be secured yet, restrict owner tools to an explicitly local development mode.

Keep availability logic behind an interface that can later use a real database.

## Private access and discoverability

The owner wants to share the site privately with friends.

An unlisted URL is not access control. Implement actual private access appropriate to this preview, without requiring external accounts to be provisioned now.

Requirements:

- A server-enforced invitation/password gate or another suitable access-control mechanism.
- No hardcoded production credentials.
- Secrets must remain server-side.
- Deployed environments must fail closed when required access configuration is missing.
- Any development bypass must be explicit and restricted to local development.
- Protect direct URLs, API endpoints, and private assets/content—not just navigation links.
- Use secure, established authentication/session practices where applicable.
- Do not put reusable secrets in share URLs or analytics.
- Owner access must remain separate from guest access.
- Add noindex/nofollow metadata and X-Robots-Tag headers.
- Disallow crawling in robots.txt and remove public sitemap discovery.
- Do not claim robots.txt or noindex prevents unauthorized access or attacks.
- Document recommended deployment protection, rate limiting, and HTTPS setup before external sharing.

Keep existing SEO infrastructure available for a future public launch, but private access and non-indexing are the current requirements.

## Future integrations

Prepare clean boundaries for:

- Stripe hosted Checkout
- A durable reservation/availability database, such as Supabase/Postgres
- Transactional email
- Authenticated owner access

Do not connect these services yet. Do not invent provider APIs or create fake working endpoints.

Use explicit disabled/unconfigured adapters that fail safely. Adding credentials later must not silently enable live bookings before the database, availability protections, payment verification, and required configuration are ready.

Document future live requirements:

- Atomic prevention of overlapping reservations
- Temporary holds coordinated with payment-session expiration
- Verified, idempotent payment webhooks
- Recovery when payment succeeds but booking confirmation fails
- Authorized cancellation and refund workflows
- Email delivery/retry handling
- Tax registration, reporting, and remittance arrangements
- Manually blocking any personal stays or bookings made outside Cabinly

Include environment-variable placeholders and integration instructions. Do not request checking-account details or private API keys in chat. Bank details will be entered directly in Stripe.

## Implementation quality

- Use existing components and styling where sensible.
- Keep the boutique hospitality presentation.
- Use server components by default and small client components for interaction.
- Keep pricing, calendar rules, and integration logic separate from presentation.
- Avoid unnecessary dependencies and infrastructure.
- Do not weaken existing tests to accommodate regressions.
- Update outdated PMS-only documentation to reflect the new preview scope.

## Testing

Add meaningful tests covering:

- Exact quote calculations, including the $604.20 example
- Invalid dates and minimum-stay enforcement
- December 10, 2026 opening date
- Checkout-day boundaries and property timezone handling
- Overlapping blocked date ranges
- Date carry-through into checkout
- Disabled live booking/payment behavior
- Private-access enforcement on direct routes and APIs
- Separation of guest and owner access
- Non-indexing behavior
- Desktop/mobile checkout usability and keyboard interactions

Run type checking, lint, unit tests, production build, and browser smoke tests. Inspect rendered desktop/mobile screenshots and fix introduced issues.

## Documentation and delivery

Document:

- How to run the preview locally
- How private guest access is configured
- How to access the local owner calendar preview
- What is and is not persisted
- How pricing, taxes, policies, and blocked dates are configured
- What remains necessary to activate real bookings safely

Finish with a concise summary, test results, local preview instructions, and remaining integration requirements.

Do not deploy, make real payments/reservations, create external accounts, or send emails.
