import { expect, test } from "@playwright/test";

const dates = "checkIn=2027-05-14&checkOut=2027-05-16";
const checkout = "/checkout/bumbly";
const api = "/api/preview/quote/bumbly";

test("guests can access pages, quotes, and assets without credentials", async ({
  request,
  page,
}) => {
  const homepage = await request.get("/");
  expect(homepage.status()).toBe(200);
  const html = await homepage.text();
  const staticChunk = html.match(/\/_next\/static\/[^" ]+\.js/)?.[0];
  expect(staticChunk).toBeTruthy();
  for (const path of [
    "/",
    "/properties/bumbly",
    "/experiences",
    "/about",
    "/contact",
    "/terms",
    "/privacy",
    "/faq",
    `${checkout}?${dates}`,
    `${api}?${dates}`,
    "/images/cabin.jpg",
    "/_next/image?url=%2Fimages%2Fcabin.jpg&w=640&q=75",
    staticChunk!,
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["www-authenticate"]).toBeUndefined();
    expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  }
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(robots.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  const crawlPolicy = await robots.text();
  expect(crawlPolicy).toContain("Disallow: /");
  expect(crawlPolicy).not.toMatch(/sitemap/i);
  expect((await request.get("/sitemap.xml")).status()).toBe(404);
  expect((await request.get("/owner/calendar")).status()).toBe(404);
  expect((await request.post("/owner/calendar")).status()).toBe(404);
  expect((await request.post(api)).status()).toBe(405);
  expect((await request.post("/api/bookings")).status()).toBe(503);
  expect((await request.post("/api/internal/booking-invoices")).status()).toBe(
    401,
  );
  const response = await page.goto("/experiences");
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});

test("legacy property URLs redirect and removed listings return 404", async ({
  request,
}) => {
  for (const prefix of ["/properties", "/checkout", "/api/preview/quote"]) {
    const legacy = await request.get(`${prefix}/deep-creek-cabin?${dates}`, {
      maxRedirects: 0,
    });
    expect(legacy.status()).toBe(308);
    expect(legacy.headers().location).toBe(`${prefix}/bumbly?${dates}`);
    expect(
      (await request.get(`${prefix}/woodland-retreat-demo?${dates}`)).status(),
    ).toBe(404);
  }
});

test("search dates carry through keyboard checkout with server pricing", async ({
  page,
  request,
  isMobile,
}) => {
  await page.goto("/");
  await page.getByLabel("Check-in", { exact: true }).fill("2027-05-14");
  await page.getByLabel("Check-out", { exact: true }).fill("2027-05-16");
  await page.getByRole("button", { name: "Find my escape" }).click();
  await expect(page).toHaveURL(/\/properties\?.*checkIn=2027-05-14/);
  await page.getByRole("link", { name: "Bumbly", exact: true }).click();
  const calendar = page.getByRole("table", {
    name: "Night-by-night preview calendar",
  });
  await expect(calendar).toBeVisible();
  await expect(
    calendar.getByRole("button", { name: /May 14, 2027.*Selected check-in/ }),
  ).toBeVisible();
  await expect(
    calendar.getByRole("button", { name: /May 16, 2027.*Selected check-out/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear dates" }).click();
  const review = page.getByRole("button", { name: "Review estimate" });
  await expect(review).toBeDisabled();

  const previous = page.getByRole("button", { name: "Previous month" });
  await previous.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("April 2027", { exact: true })).toBeVisible();
  await expect(previous).toBeFocused();

  const start = calendar.getByRole("button", { name: /April 30, 2027/ });
  await start.focus();
  await page.keyboard.press("Enter");
  await expect(start).toBeFocused();
  await expect(start).toHaveAccessibleName(/Selected check-in/);
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(
    calendar.getByRole("button", { name: /May 1, 2027/ }),
  ).toBeDisabled();
  await calendar
    .getByRole("button", { name: /May 2, 2027.*Choose as check-out/ })
    .click();
  await expect(
    calendar.getByRole("button", { name: /May 1, 2027.*Selected night/ }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("2 nights");
  await page.locator("#booking").screenshot({
    path: `test-results/date-picker-${isMobile ? "mobile" : "desktop"}.png`,
  });

  await review.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(
    new RegExp(checkout + "\\?checkIn=2027-04-30&checkOut=2027-05-02"),
  );
  await expect(
    page.getByRole("heading", { name: "Request a stay" }),
  ).toBeVisible();
  for (const amount of ["$500.00", "$30.00", "$31.80", "$42.40", "$604.20"]) {
    await expect(page.getByText(amount, { exact: true })).toBeVisible();
  }
  await expect(
    page.getByText(/Non-refundable, subject to applicable law/),
  ).toBeVisible();
  await expect(
    page.getByText(/does not reserve or temporarily hold dates/),
  ).toBeVisible();
  await expect(page.getByText(/Payments are currently closed/)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
  await page.screenshot({
    path: `test-results/checkout-${isMobile ? "mobile" : "desktop"}.png`,
    fullPage: true,
  });

  const requestLink = page.getByRole("link", { name: "Request these dates" });
  const href = await requestLink.getAttribute("href");
  const email = new URL(href!);
  expect(email.protocol).toBe("mailto:");
  expect(email.pathname).toBe("lanemets.vv@gmail.com");
  expect(email.searchParams.get("subject")).toBe("Booking request for Bumbly");
  const body = email.searchParams.get("body");
  expect(body).toContain("Check-in: 2027-04-30");
  expect(body).toContain("Check-out: 2027-05-02");
  expect(body).toContain("Estimated total: $604.20 USD");
  expect(body).toContain("Maryland sales and use tax (6%): $31.80");
  expect(body).toContain("Garrett County accommodation tax (8%): $42.40");
  await expect(page.getByText(/Send it to submit your request/)).toBeVisible();
  await expect(
    page.getByText(/email a Square invoice.*A payment receipt records payment/),
  ).toBeVisible();
  await expect(
    page.locator(
      'a[href*="stripe.com"], a[href*="squareup.com"], a[href*="square.link"]',
    ),
  ).toHaveCount(0);

  const quote = await request.get(`${api}?${dates}&total=1`);
  expect(quote.status()).toBe(200);
  expect(await quote.json()).toMatchObject({
    total: 60420,
    availability: "unverified",
  });
  expect(
    (
      await request.get(`${api}?checkIn=2026-12-09&checkOut=2026-12-12`)
    ).status(),
  ).toBe(400);
  expect(
    (await request.get(`/checkout/woodland-retreat-demo?${dates}`)).status(),
  ).toBe(404);
  await page.getByRole("link", { name: /Back to property dates/ }).click();
  await expect(
    calendar.getByRole("button", { name: /April 30, 2027.*Selected check-in/ }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("May 2, 2027");
});

test("an invalid quote has no booking-request link", async ({ page }) => {
  await page.goto(
    `${checkout}?checkIn=2027-05-14&checkOut=2027-05-15&complete=1`,
  );
  await expect(
    page.getByRole("alert").filter({ hasText: "Choose at least 2 nights." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Request these dates" }),
  ).toHaveCount(0);
});
