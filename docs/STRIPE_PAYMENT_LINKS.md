# Stripe Payment Links owner guide

Historical reference. The current manual payment procedure is in the [Square Invoices owner guide](SQUARE_INVOICES.md).

Official Stripe sources reviewed December 6, 2026. Review requirements are Stripe’s published guidance. Stripe decides whether to approve an account or website.

- [Business website for account activation FAQ](https://support.stripe.com/questions/business-website-for-account-activation-faq)
- [Website checklist](https://docs.stripe.com/get-started/checklist/website)
- [Payment Links overview](https://docs.stripe.com/payment-links)
- [Create links and fixed-price products](https://docs.stripe.com/payment-links/create)
- [Link limits, deactivation messages, and terms acceptance](https://docs.stripe.com/payment-links/customize)
- [Completion messages, receipts, and refunds](https://docs.stripe.com/payment-links/post-payment)
- [Stripe sandboxes](https://docs.stripe.com/testing-use-cases)

## Before accepting payment

1. Confirm who legally operates the rental. The owner reports a sole proprietorship, with no LLC or registered business name and Bumbly listed in county tax records. Use the individual operator’s legal name and the applicable Stripe business type. If both owners jointly operate the business, confirm the proper structure with an adviser before choosing sole proprietor. Submit identity details and documents directly in Stripe, then connect an eligible payout checking account in the Dashboard. [Stripe guidance for sellers without a separate entity](https://support.stripe.com/questions/selling-on-stripe-without-a-separate-business-entity)
2. Set the correct business/display name, customer-service contact, recognizable statement descriptor, receipt branding and delivery settings. Give both owners separate accounts with appropriate team roles and enable strong two-factor authentication.
3. Verify Bumbly’s description, real photographs, occupancy, facilities, rules and arrival details. Approve the terms and privacy notice under the actual operating identity. Confirm any applicable lodging authorization and tax requirements, including registration, rates, fee taxability, returns and remittance. Confirm the property’s applicable rental authorization with Garrett County and whether operating under a trade name requires a separate Maryland filing. [Garrett County rental guidance](https://www.garrettcountymd.gov/community-development/planning-land-management/transient-vacation-rental-units-tvrus) · [Maryland Business Express](https://businessexpress.maryland.gov/plan/select-business-name)
4. Publish the approved site over HTTPS. Set the actual production origin as `NEXT_PUBLIC_SITE_URL`. In Vercel **Settings → Deployment Protection**, ensure the production URL used for review is accessible without a Vercel login or application password. Check the home, Bumbly, contact, rates, terms and privacy pages while signed out, then submit that URL in Stripe. Noindex and an unlisted URL do not control who can access a page. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection)
5. Use a Stripe sandbox to test the steps below with Stripe test payment details. Check the exact USD total, terms acceptance, completion message, receipt, failed and successful payments, one-payment limit, manual deactivation, and refunds. Keep live collection closed until all launch prerequisites and owner approvals are complete.

## Handle a booking request

1. Review the guest’s email, independently verify the dates and quote, and check availability in the private operational calendar. Block those nights temporarily, assign a private stay reference, and record a payment deadline. The browser-local Cabinly owner calendar is a demo and does not coordinate availability.
2. For the agreed dates and amount, create a new one-time Payment Link in the Stripe Dashboard. Put the check-in and checkout dates in the accommodation product name or description. Keep the guest identity in the private operational record. Use fixed USD quantities and prices. Disable guest-adjustable quantities, optional extras, discounts, and Adaptive Pricing where applicable so the customer sees the agreed USD amount.
3. For a manually calculated total, create fixed one-time items for accommodation, cleaning, and each confirmed tax amount. The table shows how to reproduce the **proposed** two-night estimate with fixed Dashboard products and prices. Use this method only after the owner or adviser confirms the tax treatment and that manual collection and reporting meet requirements. Track the tax amounts separately in the operational ledger. Leave automatic tax and additional tax rates off for these already-itemized amounts. If using Stripe Tax in a future workflow, remove the manual tax items and separately verify lodging location, tax treatment, and the checkout total before sending the link. Processing fees are an owner expense.

| Fixed USD item | Quantity | Unit price | Amount |
| --- | ---: | ---: | ---: |
| Bumbly accommodation for agreed dates | 2 | $250.00 | $500.00 |
| Cleaning | 1 | $30.00 | $30.00 |
| Maryland sales and use tax | 1 | $31.80 | $31.80 |
| Garrett County accommodation tax | 1 | $42.40 | $42.40 |
| Total | | | $604.20 |

4. Set the approved terms and privacy URLs in Stripe and enable terms acceptance for the link. Set the limit to one payment under **Limit the number of payments**. Under **After the payment**, use a message such as “Thank you. Cabinly will email your booking confirmation separately after verifying your payment.” Send the link privately with the agreed dates, exact price, applicable written terms and payment deadline. Never reuse it for another stay.
5. Verify the transaction directly in Stripe Dashboard. Match the link or private reference, guest, amount, currency, and successful payment status. A completed checkout, pending payment, guest screenshot, or emailed receipt cannot replace Dashboard verification. Keep the hold and resolve any pending status before confirming or releasing dates. After verification, record the booking and send a separate manual confirmation.
6. Verify the link is inactive after use. Deactivate it manually when the deadline passes or the offer is withdrawn, and check payment status before releasing the hold. Treat the deadline as an operational task. Record late, duplicate, incorrect, or disputed payments, and follow the applicable written terms. For owner cancellation or unavailable accommodation, issue the agreed full refund. Refund verified duplicate charges and overpayments through Stripe, notify the guest, and update the calendar and records.
7. Keep dates, terms version, guest contact, payment/refund references, confirmation and relevant correspondence in an access-controlled record. Reconcile Stripe payouts against gross payment, taxes, refunds, processing fees and net deposits. Retain tax records and respond to Stripe disputes through the Dashboard with relevant evidence.

Cabinly uses no application Stripe API keys or webhook secrets for this workflow. Account creation, verification uploads, payout setup, payment link creation, actual payments, refunds, and deployment are owner actions.
