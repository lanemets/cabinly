# Square Invoices owner guide

The owner reports creating a Square account. Verify activation and payout setup in Square before accepting payments. The manual Dashboard flow below works with the booking requests saved by Cabinly. The opt-in [database and invoice outbox](BOOKING_DATABASE.md) uses server-side Square API credentials and can publish invoices for email delivery. It has been tested locally with a mocked Square API.

## Set up once

1. Complete Square’s identity and business verification under Bumbly’s actual operator. Link an eligible transactional payout account directly in Square. Verify business name, customer support contact and receipt details. Give each operator separate access and enable two-step verification. [Square account setup](https://squareup.com/help/us/en/article/5123-square-get-started-guide) · [Square payout setup](https://squareup.com/help/us/en/article/3896-link-and-edit-your-bank-account)
2. Confirm applicable rental authorization, state and county tax registrations, rates, taxable fees and remittance. Verify the property facts and photos and approve the public policies before taking payments. Use an unsent draft invoice to verify the wording, line items and total.

## Send one private invoice per approved stay

1. Review the date request, verify availability in the private operational calendar, and hold the agreed dates while awaiting payment.
2. In Square Dashboard, create a one-time invoice addressed to that guest. Include the check-in and checkout dates, the agreed accommodation and cleaning amounts, each applicable tax, the total in USD, the payment deadline and the approved terms. Use a single tax calculation method to avoid charging the same tax twice. The proposed two-night example is $500.00 accommodation, $30.00 cleaning, $31.80 Maryland tax, and $42.40 Garrett County tax, for $604.20 USD. Take actual amounts from the agreed, verified quote. [Create and send Square invoices](https://squareup.com/help/us/en/article/8387-create-and-send-invoices)
3. Send the invoice privately. Explain that Cabinly will email a booking confirmation after verifying payment. Check the paid status, amount and guest in Square Dashboard, record the reservation and send the separate confirmation. Keep the guest record and invoice link private.
4. If an offer expires or is withdrawn, check for pending or completed payments and cancel any unpaid invoice before releasing the dates. Follow the approved policies for owner cancellations, duplicate payments, payment errors, refunds and disputes. Keep payment and refund references and reconcile payouts against invoices and taxes.

Cabinly saves booking requests and parks invoice jobs by default. Deleting a reservation in `/admin` releases the dates immediately and records a simulated void. Resolve any existing invoice separately in Square before releasing dates in Cabinly. See the [reservation admin setup](BOOKING_DATABASE.md#reservation-admin).

To rehearse automatic invoicing, follow the Sandbox setup in the database guide. Keep live mode off until the hosted schema, retry scheduler, owner confirmation process, and payment setup are ready.
