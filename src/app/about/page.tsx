import Link from "next/link";
import { Breadcrumbs } from "@/components/layout";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Our point of view",
  "Meet Cabinly: a hospitality brand built around thoughtful stays, direct connections, and meaningful time away.",
  "/about",
);
export default function Page() {
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "About" }]} />
      <div className="editorial">
        <p className="eyebrow">THE CABINLY WAY</p>
        <h1>
          The art of
          <br />
          getting away.
        </h1>
        <p className="page-intro">
          Extraordinary stays. Unforgettable experiences. We believe the best
          escapes are remembered in moments.
        </p>
        <h2>Character over convention.</h2>
        <p>
          Cabinly is a boutique vacation rental brand, starting with homes owned
          or managed by one operator in the Deep Creek Lake area of Maryland.
          Our vision reaches beyond one style or destination: modern cabins,
          lake houses, mountain retreats, chalets, and other distinctive
          vacation homes across the US.
        </p>
        <h2>Considered hospitality.</h2>
        <p>
          A well-loved home can make a remarkable stay. Our standard is
          thoughtful presentation, useful details, and a personal connection—not
          a particular price point or architectural style. We show each property
          as it is, so you can choose with confidence.
        </p>
        <p className="notice">
          Cabinly is in preview. Current property images and specifications are
          illustrative and unverified. Reservations are not open.
        </p>
        <Link className="button" href="/properties">
          Explore the collection ↗
        </Link>
      </div>
    </div>
  );
}
