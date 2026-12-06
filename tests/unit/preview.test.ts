import { afterEach, describe, expect, it, vi } from "vitest";
import { deepCreekPreview as config } from "@/lib/preview/config";
import { quoteStay } from "@/lib/preview/quote";
import { calendarDay, earliestCheckIn } from "@/lib/preview/availability";
import { unblock } from "@/lib/preview/dates";
import { guestAccess, localOwnerAccess } from "@/lib/preview/access";
import { liveIntegrations } from "@/lib/preview/integrations";
import { getPreviewProperty } from "@/lib/preview/property";

const beforeOpening = new Date("2026-12-06T14:00:00Z");
const range = (checkIn: string, checkOut: string) => ({ checkIn, checkOut });
const quote = (checkIn: string, checkOut: string) =>
  quoteStay(
    "deep-creek-cabin",
    config,
    range(checkIn, checkOut),
    beforeOpening,
  );

describe("Cabinly quotes", () => {
  it("quotes exactly two nights at opening with separately rounded taxes", async () => {
    expect(await quote("2026-12-10", "2026-12-12")).toEqual({
      nights: 2,
      accommodation: 50000,
      cleaning: 3000,
      total: 60420,
      availability: "unverified",
      taxes: [
        { label: "Maryland sales tax", basisPoints: 600, cents: 3180 },
        {
          label: "Garrett County accommodation tax",
          basisPoints: 800,
          cents: 4240,
        },
      ],
    });
  });

  it.each([
    ["2026-12-09", "2026-12-12", "2026-12-10"],
    ["2026-12-10", "2026-12-11", "at least 2 nights"],
    ["2026-12-10", "2026-12-10", "after check-in"],
    ["2026-12-12", "2026-12-10", "after check-in"],
    ["2027-02-29", "2027-03-03", "valid"],
    ["2026-12-10T00:00Z", "2026-12-12", "valid"],
    ["2026-12-10", "", "valid"],
  ])("rejects %s to %s", async (start, end, error) => {
    expect(await quote(start, end)).toHaveProperty(
      "error",
      expect.stringContaining(error),
    );
  });

  it("keeps taxable components independent and rounds half a cent up", async () => {
    const result = await quoteStay(
      "deep-creek-cabin",
      {
        ...config,
        cleaningCents: 25,
        taxes: [
          {
            ...config.taxes[0],
            taxable: { accommodation: false, cleaning: true },
          },
          {
            ...config.taxes[1],
            taxable: { accommodation: true, cleaning: false },
          },
        ],
      },
      range("2026-12-10", "2026-12-12"),
      beforeOpening,
    );
    expect(result).toMatchObject({
      taxes: [{ cents: 2 }, { cents: 4000 }],
      total: 54027,
    });
  });

  it("uses New York midnight and counts calendar nights across DST", async () => {
    expect(earliestCheckIn(config, new Date("2027-03-14T04:59:59Z"))).toBe(
      "2027-03-13",
    );
    expect(earliestCheckIn(config, new Date("2027-03-14T05:00:00Z"))).toBe(
      "2027-03-14",
    );
    expect(await quote("2027-03-13", "2027-03-15")).toHaveProperty("nights", 2);
    expect(await quote("2027-11-06", "2027-11-08")).toHaveProperty("nights", 2);
  });

  it("checks overlapping ranges while allowing adjacent stays and checkout on a blocked night", async () => {
    const blocks = [
      range("2026-12-12", "2026-12-15"),
      range("2026-12-14", "2026-12-16"),
    ];
    const availability = { blockedRanges: vi.fn(async () => blocks) };
    const validate = (start: string, end: string) =>
      quoteStay(
        "deep-creek-cabin",
        config,
        range(start, end),
        beforeOpening,
        availability,
      );
    expect(await validate("2026-12-10", "2026-12-12")).toHaveProperty(
      "nights",
      2,
    );
    expect(await validate("2026-12-16", "2026-12-18")).toHaveProperty(
      "nights",
      2,
    );
    expect(await validate("2026-12-10", "2026-12-13")).toHaveProperty("error");
    expect(await validate("2026-12-15", "2026-12-17")).toHaveProperty("error");
    expect(availability.blockedRanges).toHaveBeenCalledWith("deep-creek-cabin");
    expect(calendarDay("2026-12-12", config.opensOn, blocks)).toBe("Blocked");
    expect(calendarDay("2026-12-09", config.opensOn, blocks)).toBe(
      "Outside preview",
    );
    expect(calendarDay("2026-12-16", config.opensOn, blocks)).toBe(
      "Eligible · unverified",
    );
    expect(unblock(blocks, range("2026-12-13", "2026-12-15"))).toEqual([
      range("2026-12-12", "2026-12-13"),
      range("2026-12-15", "2026-12-16"),
    ]);
  });

  it("leaves the demonstration property and live integrations disabled even with credentials", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "integration-test-placeholder");
    expect(getPreviewProperty("woodland-retreat-demo")).toBeUndefined();
    await expect(
      liveIntegrations.checkout.createSession("hold"),
    ).rejects.toThrow("disabled");
    await expect(
      liveIntegrations.reservations.hold(
        "p",
        "2026-12-10",
        "2026-12-12",
        beforeOpening,
      ),
    ).rejects.toThrow("disabled");
    await expect(
      liveIntegrations.email.sendReservationNotice("r"),
    ).rejects.toThrow("disabled");
    await expect(liveIntegrations.owner.requireOwner()).rejects.toThrow(
      "disabled",
    );
  });
});

afterEach(() => vi.unstubAllEnvs());

it("fails closed in production and keeps owner access independent", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("CABINLY_PREVIEW_PASSWORD", "");
  vi.stubEnv("CABINLY_LOCAL_BYPASS", "1");
  vi.stubEnv("CABINLY_LOCAL_OWNER", "1");
  const request = new Request("http://127.0.0.1/owner/calendar", {
    headers: { host: "127.0.0.1", "x-forwarded-for": "127.0.0.1" },
  });
  expect(guestAccess(request)).toBe("unconfigured");
  expect(localOwnerAccess(request)).toBe(false);
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("CABINLY_LOCAL_OWNER", "0");
  expect(guestAccess(request)).toBe("allowed");
  expect(localOwnerAccess(request)).toBe(false);
  vi.stubEnv("CABINLY_LOCAL_OWNER", "1");
  expect(localOwnerAccess(request)).toBe(true);
  expect(
    localOwnerAccess(
      new Request(request.url, {
        headers: { host: "127.0.0.1", "x-forwarded-for": "203.0.113.7" },
      }),
    ),
  ).toBe(false);
});
