import { getExperiences } from "@/lib/experiences";
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { getDestinations, getProperties } from "@/lib/properties";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/properties",
    "/experiences",
    ...getExperiences().map((e) => "/experiences/" + e.slug),
    "/destinations",
    "/about",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    ...getProperties()
      .filter((p) => p.contentStatus === "verified")
      .map((p) => "/properties/" + p.slug),
    ...getDestinations().map((d) => "/destinations/" + d.slug),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
