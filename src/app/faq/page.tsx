import { FAQ } from "@/components/faq";
import { Breadcrumbs } from "@/components/layout";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Frequently asked questions",
  "Learn how to request dates for Bumbly and how Cabinly handles availability, payment, and confirmation.",
  "/faq",
);
export default function Page() {
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "FAQ" }]} />
      <div className="editorial">
        <p className="eyebrow">GOOD TO KNOW</p>
        <h1>
          A little clarity
          <br />
          before you go.
        </h1>
        <FAQ />
      </div>
    </div>
  );
}
