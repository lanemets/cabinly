import { campaignKeys } from "@/lib/analytics";
import { Catalog } from "@/components/catalog";
import { Breadcrumbs } from "@/components/layout";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Find your stay",
  "Explore Bumbly, Cabinly’s vacation rental in Accident, Maryland.",
  "/properties",
);
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const value = (k: string) =>
    typeof q[k] === "string" ? (q[k] as string) : "";
  const n = Number(value("guests"));
  const campaign = new URLSearchParams();
  for (const key of campaignKeys) {
    if (value(key)) campaign.set(key, value(key).slice(0, 200));
  }
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "Properties" }]} />
      <p className="eyebrow">THE COLLECTION</p>
      <h1>Find your place.</h1>
      <p className="page-intro">
        Explore Bumbly and request your preferred dates.
      </p>
      <Catalog
        initialDestination={value("destination")}
        initialGuests={Number.isInteger(n) && n > 0 && n <= 50 ? n : 1}
        campaign={campaign.toString()}
        checkIn={
          /^\d{4}-\d{2}-\d{2}$/.test(value("checkIn")) ? value("checkIn") : ""
        }
        checkOut={
          /^\d{4}-\d{2}-\d{2}$/.test(value("checkOut")) ? value("checkOut") : ""
        }
      />
    </div>
  );
}
