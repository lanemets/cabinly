import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Users, BedDouble, Bath } from "lucide-react";
import type { Property } from "@/types";
export function PropertyCard({
  property: p,
  query = "",
  variant = "catalog",
}: {
  property: Property;
  query?: string;
  variant?: "catalog" | "editorial";
}) {
  const PropertyLink =
    p.bookingConfiguration.provider === "ownerrez" &&
    p.bookingConfiguration.mode === "embed"
      ? "a"
      : Link;
  return (
    <article
      className={`property-card ${variant === "editorial" ? "editorial-card" : ""}`}
    >
      <PropertyLink
        href={`/properties/${p.slug}${query}`}
        className="card-image"
      >
        <Image
          src={p.images[0].src}
          alt={p.images[0].alt}
          fill
          sizes="(max-width: 700px) 100vw, 50vw"
        />
        {variant === "catalog" && p.contentStatus !== "verified" && (
          <span className="badge">
            {p.contentStatus === "demonstration"
              ? "Demonstration property"
              : "Coming to Cabinly"}
          </span>
        )}
        <span className="image-arrow">
          <ArrowUpRight size={22} />
        </span>
      </PropertyLink>
      <div className="card-copy">
        <p className="eyebrow">{p.location}</p>
        <h3>
          <PropertyLink href={`/properties/${p.slug}${query}`}>
            {p.name}
          </PropertyLink>
        </h3>
        <p>{p.shortDescription}</p>
        {variant === "catalog" &&
          (p.maxGuests || p.bedrooms || p.bathrooms) && (
            <div className="property-specs">
              {p.maxGuests && (
                <span>
                  <Users size={15} />
                  {p.maxGuests} guests
                </span>
              )}
              {p.bedrooms && (
                <span>
                  <BedDouble size={15} />
                  {p.bedrooms} bedrooms
                </span>
              )}
              {p.bathrooms && (
                <span>
                  <Bath size={15} />
                  {p.bathrooms} baths
                </span>
              )}
            </div>
          )}
        {variant === "catalog" && p.amenities.length > 0 && (
          <p className="amenity-line">{p.amenities.slice(0, 3).join(" · ")}</p>
        )}
        {p.contentStatus !== "verified" && (
          <small>Illustrative photography</small>
        )}
        {variant === "editorial" && (
          <PropertyLink
            className="text-link"
            href={`/properties/${p.slug}${query}`}
          >
            Discover stay <ArrowUpRight size={16} />
          </PropertyLink>
        )}
      </div>
    </article>
  );
}
