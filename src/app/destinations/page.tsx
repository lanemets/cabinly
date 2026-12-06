import { PhotoCredit } from "@/components/photo-credit";
import Image from "next/image";
import Link from "next/link";
import { getDestinations } from "@/lib/properties";
import { Breadcrumbs } from "@/components/layout";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Destinations worth slowing down for",
  "Explore Cabinly destinations, starting with Deep Creek Lake in western Maryland.",
  "/destinations",
);
export default function Page() {
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "Destinations" }]} />
      <p className="eyebrow">GO SOMEWHERE THAT STAYS WITH YOU</p>
      <h1>A change of scenery.</h1>
      <p className="page-intro">
        Start with a little mountain air. Discover the places behind our stays.
      </p>
      {getDestinations().map((d) => (
        <Link
          key={d.id}
          href={"/destinations/" + d.slug}
          className="destination-feature"
        >
          <Image src={d.image.src} alt={d.image.alt} fill sizes="100vw" />
          <div>
            <p className="eyebrow">{d.region}</p>
            <h3>{d.name}</h3>
            <p>Explore the destination ↗</p>
          </div>
        </Link>
      ))}
      <PhotoCredit />
    </div>
  );
}
