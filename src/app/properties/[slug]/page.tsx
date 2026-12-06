import Image from "next/image";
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
            {p.location}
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
            Preview only. Photography is illustrative. All capacities,
            amenities, sleeping arrangements, and house rules below are sample
            content awaiting verification. This property is not available to
            book.
          </p>
        )}
        <div className="detail-layout">
          <div>
            <section id="stay-story">
              <p className="eyebrow">THE EXPERIENCE OF STAYING HERE</p>
              <h2>A different rhythm.</h2>
              <p>{p.shortDescription}</p>
              <div className="property-specs">
                <span>
                  <Users />
                  {p.maxGuests} guests
                </span>
                <span>
                  <BedDouble />
                  {p.bedrooms} bedrooms · {p.beds} beds
                </span>
                <span>
                  <Bath />
                  {p.bathrooms} baths
                </span>
              </div>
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
              <p className="eyebrow">
                {isPreview ? "SAMPLE AMENITIES" : "AMENITIES"}
              </p>
              <h2>The comforts of a good stay.</h2>
              <ul className="amenity-grid">
                {p.amenities.map((a) => (
                  <li key={a}>
                    <Check size={17} />
                    {a}
                    {isPreview && " · unverified"}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Room to rest.</h2>
              <div className="sleep-grid">
                {p.sleepingArrangements.map((s) => (
                  <div key={s.room}>
                    <BedDouble />
                    <h3>{s.room}</h3>
                    <p>{s.beds}</p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2>Good to know.</h2>
              <p>
                Check-in: {p.checkInTime}
                <br />
                Check-out: {p.checkOutTime}
              </p>
              <h3>House rules</h3>
              {p.houseRules.map((r) => (
                <p key={r}>{r}</p>
              ))}
              <p>
                {preview
                  ? "Preview rates, minimum stay, and cancellation terms appear in checkout. Arrival details and the rental agreement are pending."
                  : "Booking terms are unavailable for this demonstration property."}
              </p>
            </section>
            <section>
              <h2>A mountain escape in Maryland.</h2>
              <p>
                The property is planned for the Deep Creek Lake area. Its exact
                location and distances are not yet verified.
              </p>
              <Link href="/destinations/deep-creek-lake" className="text-link">
                Explore Deep Creek Lake ↗
              </Link>
              <h3>Places to explore in the region</h3>
              <ul>
                {p.nearbyAttractions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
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
                blocks={await configuredCalendar(preview.config).blockedRanges(
                  p.id,
                )}
                minimumNights={preview.config.minimumNights}
              />
            ) : (
              <BookingWidget />
            )}
          </aside>
        </div>
        <section className="section">
          <p className="eyebrow">KEEP EXPLORING</p>
          <h2>Another place to pause.</h2>
          {related.length ? (
            <div className="property-grid">
              {related.map((r) => (
                <PropertyCard property={r} key={r.id} />
              ))}
            </div>
          ) : (
            <p>More stays are on the horizon.</p>
          )}
        </section>
      </div>
      <a className="button mobile-book" href="#booking">
        View booking information
      </a>
    </div>
  );
}
