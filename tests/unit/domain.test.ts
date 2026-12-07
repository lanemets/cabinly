import { describe, it, expect } from "vitest";
import { properties } from "@/data/content";
import {
  filterProperties,
  validateProperties,
  getProperty,
} from "@/lib/properties";
import { getBookingAction, safeBookingUrl } from "@/lib/booking";
describe("property content", () => {
  it("has valid, unique data and known destinations", () =>
    expect(validateProperties(properties)).toBe(true));
  it("rejects duplicate records", () =>
    expect(() => validateProperties([properties[0], properties[0]])).toThrow());
  it("resolves slugs and unknown records", () => {
    expect(getProperty("bumbly")?.id).toBe("bumbly");
    expect(getProperty("unknown")).toBeUndefined();
  });
  it("offers only Bumbly and uses the manual booking provider", () => {
    expect(properties.map((property) => property.slug)).toEqual(["bumbly"]);
    expect(getProperty("woodland-retreat-demo")).toBeUndefined();
    expect(getBookingAction(properties[0].bookingConfiguration)).toEqual({
      kind: "request",
    });
  });
});
describe("filters", () => {
  it("combines filters using supplied facts and leaves unknown capacity unmatched", () => {
    const verified = {
      ...properties[0],
      maxGuests: 6,
      amenities: ["Fireplace"] as const,
    };
    const listings = [{ ...verified, amenities: [...verified.amenities] }];
    expect(filterProperties(properties, { guests: 2 })).toEqual([]);
    expect(
      filterProperties(listings, {
        destination: "deep-creek",
        guests: 6,
        amenities: ["Fireplace"],
      }),
    ).toHaveLength(1);
    expect(filterProperties(properties, { guests: 10 })).toHaveLength(0);
    expect(
      filterProperties(properties, { destination: "unknown" }),
    ).toHaveLength(0);
    expect(
      filterProperties(properties, { amenities: ["Hot tub", "Fireplace"] }),
    ).toHaveLength(0);
  });
  it("returns all records without filters", () =>
    expect(filterProperties(properties, {})).toHaveLength(1));
});
describe("booking safety", () => {
  it("rejects unsafe protocols and credentials", () => {
    for (const url of [
      "javascript:alert(1)",
      "http://booking.test",
      "https://user:password@booking.test",
      "bad",
    ])
      expect(safeBookingUrl(url)).toBeNull();
  });
  it("resolves configured hosted links", () =>
    expect(
      getBookingAction({
        provider: "hospitable",
        mode: "hosted",
        url: "https://booking.example/cabin",
      }),
    ).toEqual({ kind: "hosted", url: "https://booking.example/cabin" }));
  it("fails closed on malformed widget ids", () =>
    expect(
      getBookingAction({
        provider: "ownerrez",
        mode: "embed",
        widgetId: "<script>",
        propertyId: "123",
        hostedUrl: "https://booking.example",
      }),
    ).toEqual({ kind: "unavailable" }));
});
