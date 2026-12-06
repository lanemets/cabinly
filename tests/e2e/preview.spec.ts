import { expect, test } from "@playwright/test";

const dates = "checkIn=2027-05-14&checkOut=2027-05-16";
const checkout = "/checkout/deep-creek-cabin";
const api = "/api/preview/quote/deep-creek-cabin";

test("direct pages, quote API, image assets, and sitemap are private", async ({
  baseURL,
  request,
  page,
}) => {
  const anonymous = (path: string, options?: RequestInit) =>
    fetch(new URL(path, baseURL), options);
  const html = await (await request.get("/")).text();
  const staticChunk = html.match(/\/_next\/static\/[^" ]+\.js/)?.[0];
  expect(staticChunk).toBeTruthy();
  for (const path of [
    "/",
    "/properties/deep-creek-cabin",
    "/experiences",
    checkout,
    api,
    "/images/cabin.jpg",
    "/_next/image?url=%2Fimages%2Fcabin.jpg&w=640&q=75",
    staticChunk!,
    "/sitemap.xml",
  ]) {
    const response = await anonymous(path);
    expect(response.status, path).toBe(401);
    expect(response.headers.get("www-authenticate")).toMatch(/^Basic/);
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  }
  expect(
    (
      await anonymous(checkout, {
        headers: { Authorization: "Basic Z3Vlc3Q6d3Jvbmc=" },
      })
    ).status,
  ).toBe(401);
  const robots = await anonymous("/robots.txt");
  expect(robots.status).toBe(200);
  expect(robots.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  const crawlPolicy = await robots.text();
  expect(crawlPolicy).toContain("Disallow: /");
  expect(crawlPolicy).not.toMatch(/sitemap/i);
  expect((await request.get("/sitemap.xml")).status()).toBe(404);
  expect((await request.get("/owner/calendar")).status()).toBe(404);
  expect((await request.post("/owner/calendar")).status()).toBe(404);
  expect((await request.post(api)).status()).toBe(405);
  const response = await page.goto("/experiences");
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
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
  await page
    .getByRole("link", { name: "The Deep Creek Cabin", exact: true })
    .click();
  await expect(page.getByLabel("Check-in", { exact: true })).toHaveValue(
    "2027-05-14",
  );
  await expect(page.getByLabel("Check-out", { exact: true })).toHaveValue(
    "2027-05-16",
  );
  await expect(
    page.getByRole("table", { name: "Night-by-night preview calendar" }),
  ).toBeVisible();
  const checkIn = page.getByLabel("Check-in", { exact: true });
  await checkIn.fill("2027-06-14");
  await expect(page.getByText("June 2027", { exact: true })).toBeVisible();
  await checkIn.fill("2027-05-14");
  const previous = page.getByRole("button", { name: "Previous month" });
  await previous.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("April 2027", { exact: true })).toBeVisible();
  await expect(previous).toBeFocused();
  await page.getByRole("button", { name: "Review checkout preview" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(checkout + "\\?" + dates));
  await expect(
    page.getByRole("heading", { name: "Checkout preview" }),
  ).toBeVisible();
  for (const amount of ["$500.00", "$30.00", "$31.80", "$42.40", "$604.20"]) {
    await expect(page.getByText(amount, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("Non-refundable", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/does not reserve or temporarily hold dates/),
  ).toBeVisible();
  await expect(
    page.getByText("Payment and reservation services are disconnected."),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
  await page.screenshot({
    path: `test-results/checkout-${isMobile ? "mobile" : "desktop"}.png`,
    fullPage: true,
  });

  await page.getByRole("button", { name: "Finish preview" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(
    "Preview complete. No reservation created.",
  );
  await expect(page.getByRole("button", { name: /pay|confirm/i })).toHaveCount(
    0,
  );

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
  await expect(page.getByLabel("Check-in", { exact: true })).toHaveValue(
    "2027-05-14",
  );
});

test("a forged completion query cannot complete an invalid quote", async ({
  page,
}) => {
  await page.goto(
    `${checkout}?checkIn=2027-05-14&checkOut=2027-05-15&complete=1`,
  );
  await expect(
    page.getByRole("alert").filter({ hasText: "Choose at least 2 nights." }),
  ).toBeVisible();
  await expect(
    page.getByText("Preview complete.", { exact: false }),
  ).toHaveCount(0);
});
