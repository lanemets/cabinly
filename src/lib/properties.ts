import { properties, destinations } from "@/data/content";
import type { Property } from "@/types";
export const getProperties = () => properties;
export const getProperty = (slug: string) =>
  properties.find((p) => p.slug === slug);
export const getDestinations = () => destinations;
export const getDestination = (slug: string) =>
  destinations.find((d) => d.slug === slug);
export type Filters = {
  destination?: string;
  guests?: number;
  amenities?: string[];
};
export function filterProperties(items: Property[], f: Filters) {
  return items.filter(
    (p) =>
      (!f.destination || p.destinationId === f.destination) &&
      (!f.guests || (p.maxGuests !== undefined && p.maxGuests >= f.guests)) &&
      (!f.amenities?.length ||
        f.amenities.every((a) =>
          p.amenities.includes(a as Property["amenities"][number]),
        )),
  );
}
export function validateProperties(items: Property[]) {
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const p of items) {
    if (
      ids.has(p.id) ||
      slugs.has(p.slug) ||
      !p.images.length ||
      (p.maxGuests !== undefined &&
        (!Number.isInteger(p.maxGuests) || p.maxGuests < 1)) ||
      !destinations.some((d) => d.id === p.destinationId) ||
      !p.seo.description
    )
      throw new Error("Invalid property data");
    ids.add(p.id);
    slugs.add(p.slug);
  }
  return true;
}
