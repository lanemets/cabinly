# Cabinly single-property and Stripe Payment Link implementation

Update the existing Cabinly project for a single-property launch using Stripe Payment Links and manual booking confirmation.

Work in the current repository. Inspect AGENTS.md, existing documentation, and implementation first. Preserve useful functionality and follow the installed Next.js documentation where required.

Implement the changes, run checks, and document remaining configuration. Do not stop after planning.

## 1. Single property: Bumbly

Cabinly will initially offer only this property:

- Name: Bumbly
- Address: 2008 Bumble Bee Rd, Accident, Maryland
- Owner contact: lanemets.vv@gmail.com
- Nightly rate: $250 USD
- Cleaning fee: $30 per stay
- Minimum stay: 2 nights
- First eligible check-in: December 10, 2026
- Time zone: America/New_York
- Guest cancellation policy: non-refundable, subject to applicable law and clearly stated exceptions.

Remove all other listings and demonstration properties from customer-facing pages, search results, related properties, destination pages, structured data, and sitemaps. Retain the underlying ability to add properties later.

Choose a canonical Bumbly URL. Redirect the existing first-property URL if it changes. Removed demo property URLs should return an appropriate not-found response.

Use the supplied address as owner-provided information. Do not infer bedrooms, capacity, amenities, check-in times, licensing status, or property quality from the address. Reuse only verified property content. Clearly distinguish illustrative images from actual property photographs.

If essential property information or real photos are missing, record the gaps and keep real payment activation disabled until they are resolved.

## 2. Prepare for Stripe review

Review current official Stripe documentation before implementation:

- https://support.stripe.com/questions/business-website-for-account-activation-faq
- https://docs.stripe.com/get-started/checklist/website
- https://docs.stripe.com/payment-links

Document the sources and date reviewed.

Prepare the website to meet Stripe’s published requirements, but do not claim that Stripe has approved it or that approval is guaranteed.

The business/property information supplied to Stripe must be publicly accessible without a password or Vercel login. Inspect the existing access gate and adjust it deliberately:

- Make the business, property, contact, pricing, and policy pages accessible without authentication.
- Keep owner functionality and guest-specific information protected.
- Retain noindex directives for now because we do not want search-engine discovery.
- Explain that noindex and an unlisted URL are not access controls.
- Document any Vercel deployment-protection settings the owner must change manually.

Ensure the public site clearly presents:

- Cabinly as the brand and Bumbly as the rental.
- An accurate description of the accommodation.
- Pricing and currency: USD.
- Cleaning fee and tax breakdown.
- Direct customer-service contact.
- Booking and payment process.
- Cancellation, refund, and dispute-contact policies.
- Privacy policy and terms.

Use the actual operating/legal identity where required. Do not invent a company name, LLC, registration, license, or legal status. Ask the owner for any missing legal identity information needed before launch.

Draft policies for owner review. Distinguish guest cancellation from owner cancellation, unavailable accommodation, duplicate payment, and payment errors. Do not imply “non-refundable” allows retaining payment when the accommodation cannot be provided.

Do not publish unfinished policy placeholders as final legal terms.

## 3. Use a manual Payment Link workflow

Replace any instant-booking or automatic-confirmation assumptions with this initial workflow:

1. Guest selects preferred dates and sees an estimated itemized total.
2. Guest sends a booking request to the owner.
3. Owner checks availability and temporarily blocks the dates in the owner’s operational calendar.
4. Owner creates a stay-specific Stripe Payment Link for the exact agreed dates and total.
5. Owner sends the link to the guest with the applicable terms and payment deadline.
6. Guest pays on Stripe’s hosted page.
7. Owner verifies the payment directly in Stripe.
8. Owner records the booking and sends the guest a manual confirmation.
9. Owner disables the link and updates the calendar as appropriate.

Payment alone must not be presented as a confirmed reservation. A Stripe receipt is a payment receipt, not a Cabinly booking confirmation.

Do not build a proprietary reservation engine, automatic payment verification, Stripe webhooks, card collection, or a database for this manual version.

Do not use a generic fixed-price Payment Link for arbitrary date ranges. A chosen date range must not silently change or be ignored by a fixed-price payment page.

The simplest implementation may use a clearly labeled email booking request with the dates and quote included. If no email provider exists, use an explicit mailto action and explain that the guest must send the email. Do not display a false “request received” success message.

Do not place a live payment button on the general site unless it is tied to a specific owner-approved stay and exact amount. Do not expose a directory of guest payment links or personal booking details.

Keep the booking integration boundary clean so automation or a PMS can be introduced later.

## 4. Pricing and taxes

Preserve server-authoritative calculations and integer cents.

For the current proposed pricing, calculate and show:

- Accommodation: nights × $250.
- Cleaning: $30 once per stay.
- Maryland sales and use tax: 6%.
- Garrett County accommodation tax: 8%.

Treat the two taxes as separate, non-compounding charges. For the current proposed configuration, apply each independently to accommodation plus cleaning.

Example for two nights:

- Accommodation: $500.00
- Cleaning: $30.00
- Maryland tax: $31.80
- Garrett County tax: $42.40
- Total: $604.20 USD

This is the owner’s proposed configuration, not a claim that legal tax treatment has been independently confirmed. Document a launch requirement to confirm registration, applicable rates, taxable fees, and remittance obligations with the relevant authorities or the owner’s tax adviser.

Do not add personal income tax or Airbnb-specific service-fee taxes.

Document how to reproduce the same total in Stripe Payment Links using currently supported Stripe features. Avoid charging taxes twice through both tax-inclusive prices and added tax rates.

Stripe processing fees are an owner expense unless a separately reviewed, lawful approach is explicitly authorized. Do not add an invented processing surcharge.

## 5. Guest interface

Preserve Cabinly’s existing editorial hospitality design.

Make the experience simple and mobile-friendly:

- One property.
- Clear date selection.
- Minimum-stay and date validation.
- Transparent price breakdown.
- Visible non-refundable cancellation terms.
- “Request these dates” or similarly accurate CTA.
- Clear explanation of the owner-issued payment link and manual confirmation.
- Contact email available throughout the flow.

Do not claim live availability. If the current owner calendar is browser-local or does not update guest quotes, clearly explain that limitation to the owner and avoid presenting it as a shared reservation system.

Do not invent available dates beyond the configured eligibility rules. Owner review remains necessary.

Preserve accessibility, responsive navigation, existing useful routes, SEO metadata, and private owner access.

## 6. Stripe owner setup guide

Create a concise practical guide covering:

- Creating and verifying the Stripe account using the actual legal ownership structure.
- Connecting the payout checking account.
- Setting business name, support contact, statement descriptor, and receipt settings.
- Enabling strong two-factor authentication and separate team access for both owners.
- Completing the public website and submitting its URL.
- Testing the payment workflow in Stripe’s test environment.
- Creating a stay-specific Payment Link with dates, accurate line items, taxes, currency, and terms.
- Selecting an appropriate payment-completion message that does not claim booking confirmation.
- Limiting link reuse or deactivating paid/expired links using officially supported settings.
- Checking successful payments in the Dashboard rather than trusting guest screenshots.
- Recording payment, dates, guest contact, and confirmation in a private operational record.
- Handling duplicate payments, owner cancellation, refunds, and disputes.
- Reconciling payouts and retaining tax records.

Explain that this manual approach does not require application Stripe API keys or webhook secrets. Do not request or store secrets unnecessarily.

Keep account creation, bank linking, verification uploads, live-link creation, actual payments, and production deployment as owner-performed actions unless separately authorized.

## 7. Validation

Add or update meaningful tests for:

- Only Bumbly appears in customer-facing property discovery.
- Removed property routes and redirects.
- Date validation and two-night minimum.
- Pricing and separate tax calculations.
- Booking-request behavior.
- Honest payment and confirmation wording.
- Public access to Stripe-review pages.
- Continued protection of owner functionality.
- Mobile navigation and important accessibility interactions.

Run the project’s type checks, lint, unit tests, production build, and available browser smoke tests. Inspect the rendered property and request flow on desktop and mobile. Fix failures introduced by these changes.

Document any checks that cannot run and why.

## 8. Save the implementation state

Before finishing, save a durable handoff document at:

docs/IMPLEMENTATION_STATE.md

Include:

- What was implemented.
- Current booking and payment workflow.
- Relevant routes and configuration files.
- Tests run and actual results.
- Missing verified property content.
- Outstanding Stripe, tax, policy, and hosting setup.
- Exact next steps for the owner.
- Known limitations and safe instructions for the next agent.

Update README.md and relevant booking/design documentation to reflect the final implementation. Clearly separate completed code from owner setup and future automation.

Inspect Git status and summarize changed files. Preserve unrelated work. Do not commit, push, deploy, or perform external irreversible actions without explicit authorization.

Finish with a concise summary of changes, validation results, and the remaining launch checklist.
