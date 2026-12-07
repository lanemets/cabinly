# PMS integration

Bumbly defaults to the [manual booking request workflow](BOOKING_PREVIEW.md) and has an opt-in [Postgres and Square invoice flow](BOOKING_DATABASE.md). The provider adapters below are retained for future use. Any future PMS activation is a separate implementation and review.

Official documentation reviewed November 1, 2026:

- [OwnerRez: framework script placement](https://www.ownerrez.com/support/articles/css-magic-widgets)
- [Hospitable: add a booking widget](https://help.hospitable.com/en/articles/14804519-how-to-add-a-booking-widget-to-your-website)
- [Hospitable: hosted vs self-hosted](https://help.hospitable.com/en/articles/14804386-hospitable-hosted-vs-self-hosted-sites)
- [OwnerRez: widgets overview](https://www.ownerrez.com/support/articles/sites-widgets-overview)
- [OwnerRez: website widgets video](https://www.ownerrez.com/support/articles/website-widgets-video)

## Shared requirements

Select a provider and complete account, property, payment/payout, rate, tax, fee, agreement, cancellation, and channel synchronization setup. Each Cabinly property must map to the correct provider property. Never run separate inventory or payment capture here. Test channel calendar blocking with the provider before accepting reservations; iCal alone may have latency. Production changes require operator authorization.

## Hosted links (implemented, unconfigured)

Replace a property's `bookingConfiguration` in `src/data/content.ts` with:

```ts
{ provider: 'hospitable', mode: 'hosted', url: 'https://YOUR-VERIFIED-HOSTED-BOOKING-URL' }
// or provider: 'ownerrez'
```

Use the exact operator-provided public URL, not a private API key. HTTPS links only; malformed URLs fail closed. The link opens separately with noopener/noreferrer. Dates are not appended using guessed provider parameters. Verify any itinerary mapping against current provider documentation before implementing it.

## OwnerRez widget (adapter implemented, not live verified)

OwnerRez supplies account-generated embed code for booking/inquiry widgets. Generate the correct widget under Settings → Widgets and compare its output to the isolated component before activation. The component supports the documented widget.js and ownerrez-widget container pattern with property/widget IDs:

```ts
{ provider: 'ownerrez', mode: 'embed', widgetId: 'ACCOUNT-WIDGET-ID', propertyId: 'NUMERIC-PROPERTY-ID', hostedUrl: 'https://YOUR-VERIFIED-FALLBACK-URL' }
```

Script: `https://app.ownerrez.com/widget.js`, placed in the root layout using beforeInteractive so Next.js puts it in the head per OwnerRez framework guidance. The container uses the documented `data-widgetId`; set the property mapping inside the provider widget configuration. The fallback link remains visible. Verify generated attribute names/type, resize behavior, client navigation, CSP, domain requirements, and mobile rendering against your current account's code. No widget IDs were provided; this integration has not been exercised against a real account.

## Hospitable widget (deliberately pending)

Current documentation says the old static iframe was replaced by a dynamic loader in August 2026. Copy the **current property-specific code** from Direct Bookings → Website → Self-hosted. Direct eligibility, published URL, HTTPS, completed setup/payout, and a supported subscription/add-on are required. The CDN may require `cdn.hsptb.com` in CSP. Because the official article does not publish a universal loader contract, Cabinly does not invent one: use hosted mode now, or add the exact generated loader in the isolated adapter after reviewing its script/data attributes and validating the property URL.

The older Wix iframe path does not support Google Vacation Rentals according to Hospitable. Google Vacation Rentals eligibility/distribution must be confirmed with the provider; this custom website does not imply eligibility. Do not replace current loader code with an assumed iframe.

## Activation acceptance

Verify correct property, dates, timezone, fees, cancellation terms, accessibility, blocked-date behavior, error paths, and mobile flow in the provider's approved test workflow. Confirm actual booking notifications and synchronized inventory in the PMS. Verify analytics only sends event names/property IDs after consent; no email, payment, itinerary, or guest data. Confirm provider privacy disclosure and security policy. A real transaction is not authorized by this implementation task.

OwnerRez currently requires its hosted website or Public Booking Link as the Google Vacation Rentals landing page; a Cabinly embed alone is insufficient. [Official requirements](https://www.ownerrez.com/support/articles/google-vacation-rentals-setup-connecting).
