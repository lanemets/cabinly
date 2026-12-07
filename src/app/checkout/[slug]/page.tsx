import { randomUUID } from "node:crypto";
import { bookingRequestConfig } from "@/lib/booking/config";
import { bookingCalendar } from "@/lib/booking/database";
import { configuredCalendar } from "@/lib/preview/availability";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDates } from "@/lib/preview/dates";
import { getPreviewProperty } from "@/lib/preview/property";
import { formatUsd, quoteStay } from "@/lib/preview/quote";

import { contactEmail } from "@/data/content";

export const metadata: Metadata = { title: "Request a stay" };

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const preview = getPreviewProperty(slug);
  if (!preview) notFound();
  const { config, property } = preview;
  const query = await searchParams;
  const dates = readDates(query);
  const inviteError = query.bookingError === "invite";
  const emailError =
    query.bookingError === "sandbox-email"
      ? "Use an @example.com address, such as guest@example.com, for a Sandbox booking."
      : query.bookingError === "email"
        ? "Enter a valid email address."
        : undefined;
  const settings = bookingRequestConfig();
  const invoicingEnabled = Boolean(settings?.invoicing);
  const quote = await quoteStay(
    property.id,
    config,
    dates,
    new Date(),
    bookingCalendar(configuredCalendar(config)),
  );
  const dateQuery = new URLSearchParams(dates);
  const back = `/properties/${slug}?${dateQuery}#booking`;

  return (
    <section className="shell section checkout-preview">
      <Link href={back} className="text-link">
        ← Back to property dates
      </Link>
      <p className="eyebrow">CABINLY · BOOKING REQUEST</p>
      <h1>Request a stay</h1>
      <div className="checkout-grid">
        <div>
          <h2>{property.name}</h2>
          {"error" in quote ? (
            <div className="notice" role="alert">
              {quote.error}
            </div>
          ) : (
            <>
              <dl className="checkout-stay">
                <div>
                  <dt>Check-in</dt>
                  <dd>
                    <time dateTime={dates.checkIn}>{dates.checkIn}</time>
                  </dd>
                </div>
                <div>
                  <dt>Check-out</dt>
                  <dd>
                    <time dateTime={dates.checkOut}>{dates.checkOut}</time>
                  </dd>
                </div>
                <div>
                  <dt>Guest cancellation</dt>
                  <dd>
                    {config.cancellation}, subject to applicable law and written
                    exceptions (proposed)
                  </dd>
                </div>
              </dl>
              <p>Dates use the property’s local time ({config.timezone}).</p>
              <p>
                Availability is unverified. This quote does not reserve or
                temporarily hold dates.
              </p>
            </>
          )}
          <h3>How booking works</h3>
          <p>
            {settings
              ? "Submit a request to place a temporary hold on the dates."
              : "Online booking requests are currently unavailable."}{" "}
            {invoicingEnabled
              ? "Square emails an invoice to the address you enter."
              : "Invoices are currently paused."}
          </p>
          <p>
            A payment receipt records payment. Cabinly confirms your reservation
            separately after verifying payment.
          </p>
          <p>
            Questions or payment issues? Email{" "}
            <a className="text-link" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
            .
          </p>
          <Link className="text-link" href="/terms">
            Read the draft booking policies ↗
          </Link>
        </div>
        {!("error" in quote) && (
          <section
            className="booking-panel checkout-summary"
            aria-labelledby="price-heading"
          >
            <h2 id="price-heading">Price details</h2>
            <dl className="checkout-prices">
              <div>
                <dt>
                  Accommodation · {quote.nights} nights ×{" "}
                  {formatUsd(config.nightlyCents)}
                </dt>
                <dd>{formatUsd(quote.accommodation)}</dd>
              </div>
              <div>
                <dt>Cleaning · once per stay</dt>
                <dd>{formatUsd(quote.cleaning)}</dd>
              </div>
              {quote.taxes.map((tax) => (
                <div key={tax.label}>
                  <dt>
                    {tax.label} · {tax.basisPoints / 100}%
                  </dt>
                  <dd>{formatUsd(tax.cents)}</dd>
                </div>
              ))}
              <div className="checkout-total">
                <dt>Estimated total ({config.currency})</dt>
                <dd>{formatUsd(quote.total)}</dd>
              </div>
            </dl>
            <p className="fine-print">
              Each proposed tax applies separately to accommodation and
              cleaning. Tax treatment is pending confirmation.
            </p>
            {settings ? (
              <form
                action="/api/bookings"
                method="post"
                className="preview-form booking-request-form"
              >
                <input type="hidden" name="slug" value={property.slug} />
                <input type="hidden" name="requestId" value={randomUUID()} />
                <input type="hidden" name="checkIn" value={dates.checkIn} />
                <input type="hidden" name="checkOut" value={dates.checkOut} />
                {query.bookingError === "request" && (
                  <p className="field-error" role="alert">
                    Your estimate has been refreshed. Enter your details and try
                    again.
                  </p>
                )}
                <label>
                  Email address
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    aria-invalid={emailError ? true : undefined}
                    aria-describedby={
                      emailError
                        ? "email-error"
                        : settings.mode === "sandbox"
                          ? "email-hint"
                          : undefined
                    }
                    required
                  />
                  {emailError && (
                    <span className="field-error" id="email-error" role="alert">
                      {emailError}
                    </span>
                  )}
                  {!emailError && settings.mode === "sandbox" && (
                    <span id="email-hint">
                      Sandbox test. Use an @example.com address.
                    </span>
                  )}
                </label>
                <label>
                  Invitation code
                  <input
                    type="password"
                    name="invite"
                    autoComplete="off"
                    minLength={6}
                    maxLength={512}
                    aria-invalid={inviteError || undefined}
                    aria-describedby={inviteError ? "invite-error" : undefined}
                    required
                  />
                  {inviteError && (
                    <span
                      className="field-error"
                      id="invite-error"
                      role="alert"
                    >
                      That invitation code wasn’t recognized. Check the code and
                      try again.
                    </span>
                  )}
                </label>
                <button className="button" type="submit">
                  Request these dates
                </button>
              </form>
            ) : null}
          </section>
        )}
      </div>
    </section>
  );
}
