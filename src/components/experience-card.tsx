import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Experience } from "@/types";
export function ExperienceCard({
  experience: e,
  index = 0,
}: {
  experience: Experience;
  index?: number;
}) {
  return (
    <article className="experience-card">
      <Link href={"/experiences/" + e.slug} className="experience-image">
        <Image
          src={e.image.src}
          alt={e.image.alt}
          fill
          sizes="(max-width: 700px) 100vw, 50vw"
        />
        <span className="experience-number">0{index + 1}</span>
      </Link>
      <div className="experience-copy">
        <p className="eyebrow">{e.mood}</p>
        <h3>
          <Link href={"/experiences/" + e.slug}>
            {e.name}
            <ArrowUpRight size={20} />
          </Link>
        </h3>
        <p>{e.description}</p>
        <small>Editorial inspiration · illustrative photography</small>
      </div>
    </article>
  );
}
