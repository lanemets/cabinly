import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getExperience, getExperiences } from "@/lib/experiences";
import { ExperienceMatches } from "@/components/experience-matches";
import { ExperienceCard } from "@/components/experience-card";
import { Breadcrumbs } from "@/components/layout";
import { metadata as seo, siteUrl } from "@/lib/seo";
export function generateStaticParams() {
  return getExperiences().map((e) => ({ slug: e.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const e = getExperience(slug);
  return e ? seo(e.seo.title, e.seo.description, "/experiences/" + slug) : {};
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const e = getExperience(slug);
  if (!e) notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", path: "/" },
      { name: "Experiences", path: "/experiences" },
      { name: e.name, path: "/experiences/" + e.slug },
    ].map((i, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: i.name,
      item: new URL(i.path, siteUrl).href,
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\u003c"),
        }}
      />
      <div className="shell experience-breadcrumb">
        <Breadcrumbs
          items={[
            { label: "Experiences", href: "/experiences" },
            { label: e.name },
          ]}
        />
      </div>
      <section className="experience-hero">
        <Image
          src={e.image.src}
          alt={e.image.alt}
          fill
          priority
          sizes="100vw"
        />
        <div className="cinema-shade" />
        <div className="shell cinema-content">
          <p className="eyebrow">{e.name}</p>
          <h1>{e.headline}</h1>
          <p>{e.description}</p>
          <a className="button light-button" href="#matching-stays">
            Discover the stays ↗
          </a>
        </div>
        <small className="cinema-credit">
          Editorial inspiration · illustrative photography
        </small>
      </section>
      <div className="shell">
        <section className="section philosophy">
          <p className="eyebrow">{e.mood}</p>
          <div>
            <h2>
              A different way
              <br />
              to spend your days.
            </h2>
            {e.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
        <div className="planning-note">
          <p className="eyebrow">BEFORE YOU MAKE IT YOURS</p>
          <p>{e.planningNote}</p>
        </div>
        <div id="matching-stays">
          <ExperienceMatches experienceId={e.id} />
        </div>
        <section className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">ANOTHER WAY TO GET AWAY</p>
              <h2>Follow a different feeling.</h2>
            </div>
            <Link className="text-link" href="/experiences">
              All experiences ↗
            </Link>
          </div>
          <div className="experience-grid">
            {getExperiences()
              .filter((x) => x.id !== e.id)
              .slice(0, 2)
              .map((x, i) => (
                <ExperienceCard key={x.id} experience={x} index={i} />
              ))}
          </div>
        </section>
      </div>
    </>
  );
}
