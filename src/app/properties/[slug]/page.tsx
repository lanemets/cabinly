import { bookingCalendar } from "@/lib/booking/database";
import { bookingRequestConfig } from "@/lib/booking/config";
import Image from "next/image";
import { contactEmail } from "@/data/content";
import { formatUsd } from "@/lib/preview/quote";
import { getPropertyExperiences } from "@/lib/experiences";
import { PropertyView } from "@/components/property-view";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Users, BedDouble, Bath, MapPin, Check } from "lucide-react";
import { getProperty, getProperties } from "@/lib/properties";
import { metadata as seo } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout";
import { Gallery } from "@/components/gallery";
import { PreviewBooking } from "@/components/preview-booking";
import { getPreviewProperty } from "@/lib/preview/property";
import {
  configuredCalendar,
  earliestCheckIn,
} from "@/lib/preview/availability";
import { readDates } from "@/lib/preview/dates";
import { BookingWidget } from "@/components/booking";
import { FAQ } from "@/components/faq";
import { PropertyCard } from "@/components/property-card";
export function generateStaticParams() {
  return getProperties().map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getProperty(slug);
  return p
    ? seo(
        p.seo.title,
        p.seo.description,
        "/properties/" + p.slug,
        p.contentStatus !== "verified",
      )
    : {};
}
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const p = getProperty(slug);
  if (!p) notFound();
  const preview = getPreviewProperty(slug);
  const requestsEnabled = Boolean(bookingRequestConfig());
  const dates = readDates(await searchParams);
  const isPreview = p.contentStatus !== "verified";
  const related = getProperties().filter((x) => x.id !== p.id);
  return (
    <div className="property-detail">
      <div className="shell property-topline">
        <PropertyView propertyId={p.id} />
        <Breadcrumbs
          items={[
            { label: "Properties", href: "/properties" },
            { label: p.name },
          ]}
        />
      </div>
      <section className="property-cinema">
        <Image
          src={p.images[0].src}
          alt={p.images[0].alt}
          fill
          priority
          sizes="100vw"
        />
        <div className="cinema-shade" />
        <div className="shell cinema-content">
          <p className="eyebrow">
            {p.contentStatus === "demonstration"
              ? "DEMONSTRATION PROPERTY"
              : isPreview
                ? "PROPERTY PREVIEW"
                : "THE COLLECTION"}
          </p>
          <h1>{p.name}</h1>
          <p className="location">
            <MapPin size={16} />
            {p.address ?? p.location}
          </p>
          <p className="property-evocation">{p.shortDescription}</p>
          <a className="button light-button" href="#booking">
            Plan your stay ↗
          </a>
        </div>
        {isPreview && (
          <small className="cinema-credit">
            Illustrative photography · property preview
          </small>
        )}
      </section>
      <div className="shell">
        <nav className="property-jump" aria-label="Property sections">
          <a href="#stay-story">The stay</a>
          <a href="#property-gallery">The spaces</a>
          <a href="#essentials">The essentials</a>
          <a href="#booking">Booking information ↗</a>
        </nav>
        {isPreview && (
          <p className="notice">
            Illustrative photography does not depict {p.name}. Contact Cabinly
            for accommodation details before making travel plans.
          </p>
        )}
        <div className="detail-layout">
          <div>
            <section id="stay-story">
              <p className="eyebrow">THE EXPERIENCE OF STAYING HERE</p>
              <h2>A different rhythm.</h2>
              <p>{p.shortDescription}</p>
              {(p.maxGuests || p.bedrooms || p.bathrooms) && (
                <div className="property-specs">
                  {p.maxGuests && (
                    <span>
                      <Users />
                      {p.maxGuests} guests
                    </span>
                  )}
                  {p.bedrooms && (
                    <span>
                      <BedDouble />
                      {p.bedrooms} bedrooms{p.beds ? ` · ${p.beds} beds` : ""}
                    </span>
                  )}
                  {p.bathrooms && (
                    <span>
                      <Bath />
                      {p.bathrooms} baths
                    </span>
                  )}
                </div>
              )}
              <p>{p.description}</p>
            </section>
            <section>
              <p className="eyebrow">SIGNATURE EXPERIENCES</p>
              <h2>Time away, your way.</h2>
              {getPropertyExperiences(p).length ? (
                <ul>
                  {getPropertyExperiences(p).map((e) => (
                    <li key={e.id}>
                      <Link href={"/experiences/" + e.slug}>{e.name} ↗</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <p>
                    Signature experiences for this home have not yet been
                    verified. No wellness facilities, private outdoor spaces,
                    hosted activities, or services are promised in this preview.
                  </p>
                  <Link href="/experiences" className="text-link">
                    Explore our editorial inspiration ↗
                  </Link>
                </>
              )}
            </section>
            <section id="property-gallery">
              <p className="eyebrow">SPACES & INTERIORS</p>
              <h2>A closer look.</h2>
              {isPreview && (
                <p>
                  Explore the visual study. These images are illustrative and do
                  not depict the actual rental.
                </p>
              )}
              <Gallery images={p.images} illustrative={isPreview} />
            </section>
            <section id="essentials">
              <h2>Stay essentials.</h2>
              {p.amenities.length > 0 && (
                <ul className="amenity-grid">
                  {p.amenities.map((amenity) => (
                    <li key={amenity}>
                      <Check size={17} />
                      {amenity}
                    </li>
                  ))}
                </ul>
              )}
              {p.sleepingArrangements.length > 0 && (
                <ul className="sleep-grid">
                  {p.sleepingArrangements.map((room) => (
                    <li key={room.room}>
                      {room.room} · {room.beds}
                    </li>
                  ))}
                </ul>
              )}
              {p.checkInTime && <p>Check-in: {p.checkInTime}</p>}
              {p.checkOutTime && <p>Check-out: {p.checkOutTime}</p>}
              {p.houseRules.map((rule) => (
                <p key={rule}>{rule}</p>
              ))}
              <p>
                For occupancy, accessibility, amenities, arrival details, or
                house rules, email{" "}
                <a className="text-link" href={`mailto:${contactEmail}`}>
                  {contactEmail}
                </a>
                .
              </p>
            </section>
            {preview && (
              <section>
                <h2>Rates and booking.</h2>
                <p>
                  {formatUsd(preview.config.nightlyCents)} USD per night and{" "}
                  {formatUsd(preview.config.cleaningCents)} USD cleaning per
                  stay. Minimum stay is {preview.config.minimumNights} nights.
                  Earliest eligible check-in is{" "}
                  <time dateTime={preview.config.opensOn}>
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "long",
                      timeZone: "UTC",
                    }).format(new Date(preview.config.opensOn + "T00:00:00Z"))}
                  </time>
                  .
                </p>
                <p>
                  Proposed taxes on accommodation and cleaning:{" "}
                  {preview.config.taxes
                    .map((tax) => `${tax.label} (${tax.basisPoints / 100}%)`)
                    .join(" and ")}
                  . Select dates for an itemized estimate.
                </p>
                <p>
                  Proposed guest cancellation policy is non-refundable, subject
                  to applicable law and written exceptions.{" "}
                  {requestsEnabled
                    ? "Booking requires an invitation."
                    : "Payments are currently closed."}
                </p>
                <Link className="text-link" href="/terms">
                  Read the draft booking policies ↗
                </Link>
              </section>
            )}
            <section>
              <h2>Explore western Maryland.</h2>
              <Link href="/destinations/deep-creek-lake" className="text-link">
                Explore the Deep Creek Lake area ↗
              </Link>
              {p.nearbyAttractions.length > 0 && (
                <ul>
                  {p.nearbyAttractions.map((attraction) => (
                    <li key={attraction}>{attraction}</li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <h2>Before you arrive.</h2>
              <FAQ />
            </section>
          </div>
          <aside>
            {preview ? (
              <PreviewBooking
                slug={p.slug}
                dates={dates}
                earliest={earliestCheckIn(preview.config)}
                blocks={await bookingCalendar(
                  configuredCalendar(preview.config),
                ).blockedRanges(p.id)}
                minimumNights={preview.config.minimumNights}
                requestsEnabled={requestsEnabled}
              />
            ) : (
              <BookingWidget />
            )}
          </aside>
        </div>
        {related.length > 0 && (
          <section className="section">
            <h2>Explore more stays.</h2>
            <div className="property-grid">
              {related.map((property) => (
                <PropertyCard property={property} key={property.id} />
              ))}
            </div>
          </section>
        )}
      </div>
      <a className="button mobile-book" href="#booking">
        View booking information
      </a>
    </div>
  );
}
