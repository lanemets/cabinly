import { experiences } from "@/data/experiences";
import { getProperties } from "@/lib/properties";
import type { Property } from "@/types";
export const getExperiences = () => experiences;
export const getExperience = (slug: string) =>
  experiences.find((e) => e.slug === slug);
export function getPropertyExperiences(property: Property) {
  if (property.contentStatus !== "verified") return [];
  return experiences.filter((e) =>
    property.experiences.some(
      (a) =>
        a.experienceId === e.id &&
        a.status === "verified" &&
        Boolean(a.evidence?.trim()),
    ),
  );
}
export function getExperienceProperties(
  id: string,
  items: Property[] = getProperties(),
) {
  return items.filter((p) =>
    getPropertyExperiences(p).some((e) => e.id === id),
  );
}
