import { test, expect, type Page } from "@playwright/test";
async function settlePhotos(page: Page) {
  for (const photo of await page.locator("main img").all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page.locator("h1").click();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

test("home, local search, filters, and empty state", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Some places stay with you." }),
  ).toBeVisible();
  await page.getByLabel("Guests", { exact: true }).selectOption("6");
  await page.getByRole("button", { name: "Find my escape" }).click();
  await expect(page).toHaveURL(/guests=6/);
  await expect(page.getByRole("status")).toContainText("1 stay");
  await page.getByLabel("Hot tub", { exact: true }).check();
  await expect(
    page.getByRole("heading", { name: "A different kind of escape?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show all stays" }).click();
  await expect(page.getByRole("status")).toContainText("2 stays");
});
test("property details, accessible gallery, and honest booking CTA", async ({
  page,
}) => {
  await page.goto("/properties/deep-creek-cabin");
  await expect(
    page.getByRole("heading", { name: "The Deep Creek Cabin", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Review checkout preview" }),
  ).toBeEnabled();
  const photo = page.getByRole("button", { name: /Open photo 1/ });
  await photo.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(
    page.getByRole("heading", { name: /photo 2 of 3/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(photo).toBeFocused();
});
test("guest routes, metadata, and unknown property", async ({ page }) => {
  for (const route of [
    "/properties/woodland-retreat-demo",
    "/destinations",
    "/destinations/deep-creek-lake",
    "/about",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
  ]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("link[rel=canonical]")).toHaveCount(1);
  }
  const response = await page.goto("/properties/missing");
  expect(response?.status()).toBe(404);
});
test("newsletter does not fake persistence", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Notes from Cabinly.").fill("guest@example.com");
  await page.getByLabel(/I agree to receive/).check();
  await page.getByRole("button", { name: "Keep me in the loop" }).click();
  await expect(page.getByRole("status")).toContainText(
    "has not been saved or sent",
  );
});
test("navigation and responsive layout", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByLabel("Open navigation").click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Destinations", exact: true })
      .click();
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).not.toBeVisible();
  } else {
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Destinations", exact: true })
      .click();
  }
  await expect(page).toHaveURL("/destinations");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
  await settlePhotos(page);
  await page.screenshot({
    path: `test-results/destinations-${isMobile ? "mobile" : "desktop"}.png`,
    fullPage: true,
  });
  if (!isMobile) {
    await page.setViewportSize({ width: 820, height: 1180 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
    await page.getByLabel("Open navigation").click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Experiences", exact: true })
      .click();
    await expect(page).toHaveURL("/experiences");
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).not.toBeVisible();
  }
});

test("dates remain preferences and photographs render", async ({
  page,
  isMobile,
}) => {
  await page.goto("/?utm_source=smoke");
  await expect(page.locator(".hero-photo")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".hero-photo")
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await settlePhotos(page);
  await page.screenshot({
    path: `test-results/home-${isMobile ? "mobile" : "desktop"}.png`,
    fullPage: true,
  });
  await page.getByLabel("Check-in", { exact: true }).fill("2027-05-14");
  await page.getByLabel("Check-out", { exact: true }).fill("2027-05-17");
  await page.getByRole("button", { name: "Find my escape" }).click();
  await expect(page).toHaveURL(/checkIn=2027-05-14/);
  await expect(page).toHaveURL(/utm_source=smoke/);
  await expect(page.getByRole("status")).toContainText(
    "Availability is not checked",
  );
  await page
    .getByRole("heading", { name: "The Deep Creek Cabin" })
    .getByRole("link")
    .click();
  await expect(page).toHaveURL(/checkOut=2027-05-17/);
  await expect(page).toHaveURL(/utm_source=smoke/);
  await expect(
    page.getByRole("button", { name: "Review checkout preview" }),
  ).toBeEnabled();
  await settlePhotos(page);
  await page.screenshot({
    path: `test-results/property-${isMobile ? "mobile" : "desktop"}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
  ).toBe(false);
});

test("experience-first discovery stays honest and accessible", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Discover the experiences", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL("/experiences");
  for (const slug of [
    "reset-and-recharge",
    "disconnect-and-unwind",
    "gather-and-celebrate",
    "explore-and-discover",
  ]) {
    await page.goto("/experiences/" + slug);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      new RegExp("/experiences/" + slug + "$"),
    );
    await expect(
      page.getByRole("heading", { name: "Verified stays are on the horizon." }),
    ).toBeVisible();
    await expect(
      page.getByText("Our current properties are previews.", { exact: false }),
    ).toBeVisible();
    await expect(
      page.locator(".experience-matches .property-card"),
    ).toHaveCount(0);
  }
  await page.goto("/experiences/reset-and-recharge");
  await settlePhotos(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
  ).toBe(false);
  await page.screenshot({
    path: `test-results/experience-${isMobile ? "mobile" : "desktop"}.png`,
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Browse all property previews" })
    .click();
  await expect(page).toHaveURL("/properties");
  const response = await page.goto("/experiences/missing");
  expect(response?.status()).toBe(404);
});

test("property booking remains reachable from the editorial introduction", async ({
  page,
}) => {
  await page.goto("/properties/deep-creek-cabin");
  await page.getByRole("link", { name: "Plan your stay" }).click();
  await expect(page).toHaveURL(/#booking$/);
  await expect(
    page.getByRole("button", { name: "Review checkout preview" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Review checkout preview" }),
  ).toBeEnabled();
  await page
    .getByRole("navigation", { name: "Property sections" })
    .getByRole("link", { name: "The essentials" })
    .click();
  await expect(page).toHaveURL(/#essentials$/);
});
