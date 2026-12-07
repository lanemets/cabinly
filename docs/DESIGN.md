# Design system — The art of getting away

Current creative direction: [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md).

## Positioning and voice

Primary headline: **Some places stay with you.** Philosophy: **The art of getting away.** Promise: **Extraordinary stays. Unforgettable experiences.** Write about anticipation, restoration, connection, and discovery without implying unverified services, facilities, privacy, or guaranteed outcomes. The collection can include modern cabins, lake houses, chalets, and other distinctive homes at different price points.

## Tokens and composition

`src/app/globals.css` defines ivory/charcoal/forest/stone colors, a six-step spacing scale (`--space-xs` through `--space-section`), editorial/display type scales, serif/sans families, borders, buttons, and photographic surfaces. System fonts avoid external font requests. Typography, generous whitespace, asymmetry, square geometry, and cinematic imagery provide the visual character; no new animation or design dependencies are needed.

The homepage follows a deliberate narrative: immersive hero → philosophy → architectural collection → four experiences → signature moments → values → optional planning/search → essentials → photographic closing invitation. Search is separated from the hero. Editorial cards omit marketplace-style amenity/icon rows; the catalog retains practical metadata and filters.

## Experience architecture

`Experience` and `ExperienceAssociation` live in `src/types/index.ts`; content lives in `src/data/experiences.ts`. Repositories in `src/lib/experiences.ts` serve index/detail pages and verified property matches. Eligible associations require a `verified` property, `verified` association, and nonempty evidence. Bumbly has no verified associations. Never turn an amenity sample into an experience claim.

A verified property status is a publication gate: the operator must verify the full listing, actual photos, policies, location, and relevant evidence before changing it. It also enables property indexing/sitemap inclusion. PMS activation remains separate and must be tested. No experience packages, events, wellness services, or guided activities are sold by these pages.

## Photography and transparency

The chalet hero, forest, coffee, dining, bedroom, and cabin images are clearly labeled editorial illustrations. They do not establish the quality, amenities, or surroundings of an actual rental. Signature moments are ideas, not inclusions. Deep Creek Lake State Park photography retains its existing license credit. Use descriptive new filenames when replacing assets so optimized images do not retain an earlier illustration under the same cache key.

## Responsive and accessible behavior

Mobile gets a cinematic stacked introduction, single-column stories, usable image crops, a collapsible navigation, and persistent property booking-information access. Visible focus rings, native labeled search fields, reduced-motion preferences, and Radix gallery keyboard/focus behavior are retained. Primary actions are at least 44px. Lower galleries remain lazy loaded. Screenshot QA waits for all relevant photos to load before capture.

## Validation

Retain filtering, dates/UTM flow, truthful booking/newsletter states, routes, metadata, mobile navigation, and accessible gallery assertions. Add tests for experience matching safeguards, every experience route, empty states, and access from the property introduction to booking and essentials. Review desktop/mobile renders alongside production build, strict type checking, lint, and unit/browser tests. No claim of independent WCAG or Core Web Vitals certification is made.

## Bumbly booking requests

The launch experience presents one rental, Bumbly, using the existing editorial layout. The property calendar leads to an itemized USD estimate. When record mode and the database are configured, the checkout presents a guest email field and an invitation code of at least six characters, then acknowledges the saved request. Keep guest estimates, payment status, and owner confirmation visually and verbally distinct. Label illustrative photographs and publish capacity, amenities, and room details only after verification.
