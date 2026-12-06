import Link from "next/link";
import { getExperiences } from "@/lib/experiences";
import { ExperienceCard } from "@/components/experience-card";
import { Breadcrumbs } from "@/components/layout";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "The art of getting away · Experiences",
  "Four ways to get away: restoration, nature, connection, and discovery. Explore Cabinly’s editorial inspiration and future verified stays.",
  "/experiences",
);
export default function Page() {
  return (
    <div className="shell page-space">
      <Breadcrumbs items={[{ label: "Experiences" }]} />
      <div className="experience-index-intro">
        <p className="eyebrow">THE ART OF GETTING AWAY</p>
        <h1>
          How do you want
          <br />
          to <em>feel?</em>
        </h1>
        <p className="page-intro">
          A little more rested. A little more connected. A little further from
          the everyday. Begin with the feeling.
        </p>
      </div>
      <p className="editorial-disclosure">
        Editorial inspiration, not bookable packages. Property experiences will
        appear only after operator verification.
      </p>
      <div className="experience-grid">
        {getExperiences().map((e, i) => (
          <ExperienceCard key={e.id} experience={e} index={i} />
        ))}
      </div>
      <section className="about-strip section">
        <p className="eyebrow">SOMEWHERE TO BEGIN</p>
        <h2>
          The place is only
          <br />
          part of the story.
        </h2>
        <Link className="text-link" href="/properties">
          Explore the collection ↗
        </Link>
      </section>
    </div>
  );
}
