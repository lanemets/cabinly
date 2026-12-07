import type { Metadata } from "next";
const bookingPreview = true;
const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://cabinly.example";
export const siteUrl = new URL(raw);
if (!["http:", "https:"].includes(siteUrl.protocol))
  throw new Error("SITE_URL must be HTTP(S)");
export function metadata(
  title: string,
  description: string,
  path: string,
  noindex = false,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      images: [
        {
          url: "/images/interior.jpg",
          width: 1600,
          height: 1000,
          alt: "Illustrative contemporary interior; not a listed rental",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/interior.jpg"],
    },
    robots: { index: !bookingPreview && !noindex, follow: !bookingPreview },
  };
}
