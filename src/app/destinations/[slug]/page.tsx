import { PhotoCredit } from "@/components/photo-credit";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  getDestination,
  getDestinations,
  getProperties,
} from "@/lib/properties";
import { Breadcrumbs } from "@/components/layout";
import { PropertyCard } from "@/components/property-card";
import { metadata as seo, siteUrl } from "@/lib/seo";
export function generateStaticParams() {
  return getDestinations().map((d) => ({ slug: d.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const d = getDestination(slug);
  return d ? seo(d.seo.title, d.seo.description, "/destinations/" + slug) : {};
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl.href },
      {
        "@type": "ListItem",
        position: 2,
        name: "Destinations",
        item: new URL("/destinations", siteUrl).href,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: d.name,
        item: new URL("/destinations/" + slug, siteUrl).href,
      },
    ],
  };
  return (
    <div className="shell page-space">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\u003c"),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "Destinations", href: "/destinations" },
          { label: d.name },
        ]}
      />
      <p className="eyebrow">{d.region} · DESTINATION GUIDE</p>
      <h1>
        {d.name}.<br />A breath of fresh air.
      </h1>
      <p className="page-intro">{d.description}</p>
      <div className="destination-feature">
        <Image
          src={d.image.src}
          alt={d.image.alt}
          fill
          priority
          sizes="100vw"
        />
      </div>
      <PhotoCredit />
      <div className="editorial">
        <h2>Your Deep Creek weekend getaway.</h2>
        <p>
          Give yourself permission to do less. A Deep Creek Lake vacation can be
          a weekend spent catching up with friends, lingering over breakfast,
          and exploring the outdoors at your own pace.
        </p>
        <h2>Find your season.</h2>
        <p>
          In warmer months, plan time by the lake and on nearby trails. Autumn
          brings a different palette to the mountains; winter invites a slower
          retreat indoors or a day of seasonal recreation. Check official local
          sources for weather, access, and operating schedules before you
          travel.
        </p>
        <h2>Plan a thoughtful stay.</h2>
        <p>
          When comparing Deep Creek Lake cabin rentals, consider your group’s
          needs: sleeping arrangements, accessibility, pet policies, and how far
          you’d like to be from the lake. Maryland mountain cabin rentals vary,
          so confirm every important detail before booking.
        </p>
        <Link className="text-link" href="/faq">
          Questions about planning your stay? ↗
        </Link>
      </div>
      <section className="section">
        <p className="eyebrow">STAY A LITTLE LONGER</p>
        <h2>Our Deep Creek Lake previews.</h2>
        <p>
          Sample listings only. Confirmed property information and booking are
          coming later.
        </p>
        <div className="property-grid">
          {getProperties()
            .filter((p) => p.destinationId === d.id)
            .map((p) => (
              <PropertyCard property={p} key={p.id} />
            ))}
        </div>
      </section>
    </div>
  );
}
