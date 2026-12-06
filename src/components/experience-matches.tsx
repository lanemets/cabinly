import Link from "next/link";
import { getExperienceProperties } from "@/lib/experiences";
import { PropertyCard } from "@/components/property-card";
export function ExperienceMatches({ experienceId }: { experienceId: string }) {
  const properties = getExperienceProperties(experienceId);
  return (
    <section className="section experience-matches">
      <p className="eyebrow">THE COLLECTION, THROUGH THIS LENS</p>
      <h2>Find your kind of escape.</h2>
      {properties.length ? (
        <div className="property-grid">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} variant="editorial" />
          ))}
        </div>
      ) : (
        <div className="experience-empty">
          <p className="eyebrow">A CHAPTER STILL TAKING SHAPE</p>
          <h3>Verified stays are on the horizon.</h3>
          <p>
            Our current properties are previews. No stays have been verified for
            this experience yet, and no activities or services are included or
            bookable here.
          </p>
          <Link href="/properties" className="text-link">
            Browse all property previews <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
    </section>
  );
}
