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
    expect(getProperty("deep-creek-cabin")?.id).toBe("deep-creek-cabin");
    expect(getProperty("unknown")).toBeUndefined();
  });
  it("allows quotes only for Deep Creek and keeps other samples unavailable", () =>
    properties.forEach((property) =>
      expect(getBookingAction(property.bookingConfiguration)).toEqual({
        kind: property.id === "deep-creek-cabin" ? "preview" : "unavailable",
      }),
    ));
});
describe("filters", () => {
  it("combines destination, guest count, and amenities", () => {
    expect(
      filterProperties(properties, {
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
    expect(filterProperties(properties, {})).toHaveLength(2));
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
