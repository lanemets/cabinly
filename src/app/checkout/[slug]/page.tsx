import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDates } from "@/lib/preview/dates";
import { getPreviewProperty } from "@/lib/preview/property";
import { quoteStay } from "@/lib/preview/quote";

export const metadata: Metadata = { title: "Checkout preview" };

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
  const quote = await quoteStay(property.id, config, dates);
  const dateQuery = new URLSearchParams(dates);
  const back = `/properties/${slug}?${dateQuery}#booking`;
  const complete = query.complete === "1";
  const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: config.currency,
  });
  const price = (cents: number) => currency.format(cents / 100);

  return (
    <section className="shell section checkout-preview">
      <Link href={back} className="text-link">
        ← Back to property dates
      </Link>
      <p className="eyebrow">CABINLY · PRIVATE PREVIEW</p>
      <h1>Checkout preview</h1>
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
                  <dt>Cancellation policy</dt>
                  <dd>{config.cancellation}</dd>
                </div>
              </dl>
              <p>Dates use the property’s local time ({config.timezone}).</p>
              <p>
                Availability is unverified. This quote does not reserve or
                temporarily hold dates.
              </p>
            </>
          )}
          <p>Payment and reservation services are disconnected.</p>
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
                  {price(config.nightlyCents)}
                </dt>
                <dd>{price(quote.accommodation)}</dd>
              </div>
              <div>
                <dt>Cleaning · once per stay</dt>
                <dd>{price(quote.cleaning)}</dd>
              </div>
              {quote.taxes.map((tax) => (
                <div key={tax.label}>
                  <dt>
                    {tax.label} · {tax.basisPoints / 100}%
                  </dt>
                  <dd>{price(tax.cents)}</dd>
                </div>
              ))}
              <div className="checkout-total">
                <dt>Total ({config.currency})</dt>
                <dd>{price(quote.total)}</dd>
              </div>
            </dl>
            <p className="fine-print">
              Preview taxes apply separately to accommodation and cleaning. The
              tax treatment of cleaning must be confirmed before live booking
              opens.
            </p>
            {complete ? (
              <p className="notice" role="status">
                Preview complete. No reservation created.
              </p>
            ) : (
              <form action={`/checkout/${slug}`}>
                <input type="hidden" name="checkIn" value={dates.checkIn} />
                <input type="hidden" name="checkOut" value={dates.checkOut} />
                <button className="button" name="complete" value="1">
                  Finish preview
                </button>
              </form>
            )}
          </section>
        )}
      </div>
    </section>
  );
}
