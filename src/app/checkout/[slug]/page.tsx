import { randomUUID } from "node:crypto";
import { invoiceConfig } from "@/lib/booking/config";
import { bookingCalendar } from "@/lib/booking/database";
import { configuredCalendar } from "@/lib/preview/availability";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDates } from "@/lib/preview/dates";
import { getPreviewProperty } from "@/lib/preview/property";
import { formatUsd, quoteStay } from "@/lib/preview/quote";

import { bookingRequestHref } from "@/lib/booking/request";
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
  const settings = invoiceConfig();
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
          {settings ? (
            <p>
              Submit your request to hold the dates while Square processes your
              invoice. Cabinly confirms your booking separately after verifying
              payment.
            </p>
          ) : (
            <p>
              Cabinly reviews your emailed dates and checks availability.
              Payments are currently closed.
            </p>
          )}
          <p>
            {settings
              ? "Square emails an invoice to the address you enter."
              : "When payments open, the owner can email a Square invoice for the agreed stay and total."}{" "}
            A payment receipt records payment. Your reservation is confirmed
            only when Cabinly sends a separate confirmation after verifying
            payment.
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
                {settings.mode === "sandbox" && (
                  <p>Sandbox test. Use an example.com email address.</p>
                )}
                <label>
                  Email for the invoice
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </label>
                <label>
                  Invitation code
                  <input
                    type="password"
                    name="invite"
                    autoComplete="off"
                    maxLength={512}
                    required
                  />
                </label>
                <button className="button" type="submit">
                  Request invoice
                </button>
              </form>
            ) : (
              <>
                <a
                  className="button"
                  href={bookingRequestHref(property.name, dates, quote)}
                >
                  Request these dates
                </a>
                <p className="fine-print">
                  Opens a draft in your email app. Send it to submit your
                  request.
                </p>
              </>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
