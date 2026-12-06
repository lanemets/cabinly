import { describe, it, expect } from "vitest";
import {
  getExperiences,
  getExperience,
  getExperienceProperties,
  getPropertyExperiences,
} from "@/lib/experiences";
import { properties } from "@/data/content";
import type { Property } from "@/types";
describe("experience discovery", () => {
  it("defines four unique, routable experiences with editorial SEO", () => {
    const all = getExperiences();
    expect(all).toHaveLength(4);
    expect(new Set(all.map((e) => e.id)).size).toBe(4);
    expect(new Set(all.map((e) => e.slug)).size).toBe(4);
    for (const e of all) {
      expect(getExperience(e.slug)).toEqual(e);
      expect(e.seo.description).toBeTruthy();
      expect(e.image.alt).toContain("Illustrative");
    }
    expect(getExperience("missing")).toBeUndefined();
  });
  it("never presents current previews as experience matches", () => {
    for (const e of getExperiences())
      expect(getExperienceProperties(e.id)).toEqual([]);
  });
  it("requires a verified property, verified association, and written evidence", () => {
    const sample: Property = {
      ...properties[0],
      experiences: [
        {
          experienceId: "reset",
          status: "verified",
          evidence:
            "Operator confirmed suitability from verified property information",
        },
      ],
    };
    expect(getPropertyExperiences(sample)).toEqual([]);
    const verified: Property = { ...sample, contentStatus: "verified" };
    expect(getExperienceProperties("reset", [verified])).toEqual([verified]);
    expect(
      getPropertyExperiences({
        ...verified,
        experiences: [
          {
            experienceId: "reset",
            status: "pending",
            evidence: "awaiting review",
          },
        ],
      }),
    ).toEqual([]);
    expect(
      getPropertyExperiences({
        ...verified,
        experiences: [
          { experienceId: "reset", status: "verified", evidence: "  " },
        ],
      }),
    ).toEqual([]);
  });
  it("supports multiple experiences and ignores unknown references", () => {
    const verified: Property = {
      ...properties[0],
      contentStatus: "verified",
      experiences: [
        {
          experienceId: "reset",
          status: "verified",
          evidence: "Verified rest-focused suitability",
        },
        {
          experienceId: "gather",
          status: "verified",
          evidence: "Verified dining and occupancy rules",
        },
        {
          experienceId: "unknown",
          status: "verified",
          evidence: "Not a known category",
        },
      ],
    };
    expect(getPropertyExperiences(verified).map((e) => e.id)).toEqual([
      "reset",
      "gather",
    ]);
    expect(getExperienceProperties("disconnect", [verified])).toEqual([]);
  });
});
