import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["handyman-plymouth-meeting-pa", "drywall-repair-plymouth-meeting-pa", "basement-remodeling-plymouth-meeting-pa", "deck-patio-repair-whitemarsh-conshohocken", "wood-deck-staining-plymouth-meeting-pa", "basement-ceiling-painting-plymouth-meeting-pa", "trim-carpentry-repair-plymouth-meeting-pa"];

test.beforeEach(async ({ page }) => {
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => route.abort());
});

for (const path of ["/", "/blog/", ...slugs.map((slug) => `/blog/${slug}/`)]) {
  test(`static HTML hydrates without errors: ${path}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && /hydrat|Minified React error/.test(message.text())) errors.push(message.text());
    });
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await page.locator("footer, #contact").first().scrollIntoViewIfNeeded().catch(() => {});
    await expect.poll(() => errors).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const path of ["/", "/blog/", "/blog/drywall-repair-plymouth-meeting-pa/"]) {
  test(`mobile accessibility: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.locator("main").waitFor();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
}

test("article remains readable with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/blog/drywall-repair-plymouth-meeting-pa/");
  await expect(page.locator("h1")).toContainText("Drywall");
  await expect(page.getByRole("heading", { name: "Request a local estimate" })).toBeVisible();
  await context.close();
});

test("client navigation restores home SEO and renders contact navigation", async ({ page }) => {
  await page.goto("/blog/drywall-repair-plymouth-meeting-pa/");
  await page.getByRole("link", { name: "Back to LambertWorks" }).click();
  await expect(page).toHaveTitle("Handyman in Plymouth Meeting, PA | LambertWorks");
  await expect(page.locator("#blog-post-schema")).toHaveCount(0);
  await page.getByRole("link", { name: "Contact", exact: true }).first().click();
  await expect(page.locator("#contact")).toBeInViewport();
});

test("repair notes support native scrolling and keyboard-accessible controls", async ({ page }) => {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Home repair notes" });
  await carousel.scrollIntoViewIfNeeded();
  const list = carousel.getByRole("list");
  await carousel.getByRole("button", { name: "Next Home repair notes" }).click();
  await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(carousel.getByRole("button", { name: "Previous Home repair notes" })).toBeEnabled();
});


test("desktop home is accessible and images load with correct dimensions", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  for (const image of await page.locator("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations.map(({ id }) => id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("local preview does not send visits to production GA4", async ({ page }) => {
  const requests = [];
  page.on("request", (request) => {
    if (/googletagmanager\.com|google-analytics\.com/.test(request.url())) requests.push(request.url());
  });
  await page.goto("/");
  expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
  expect(requests).toEqual([]);
});

async function captureAnalytics(page) {
  await page.addInitScript(() => {
    window.__analyticsEvents = JSON.parse(sessionStorage.getItem("testAnalytics") || "[]");
    window.gtag = (...args) => {
      window.__analyticsEvents.push(args);
      sessionStorage.setItem("testAnalytics", JSON.stringify(window.__analyticsEvents));
    };
  });
}

test("service discovery and email instructions match the local landing", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#introduction")).toContainText("Plymouth Meeting, Blue Bell and Skippack, PA");
  await expect(page.locator("#introduction")).toContainText("Drywall, painting, carpentry and home repairs");
  const servicesLink = page.getByRole("link", { name: "See Repair Services", exact: true });
  await expect(servicesLink).toHaveAttribute("href", "#services");
  await servicesLink.click();
  await expect(page.locator("#services")).toBeInViewport();
  await page.locator('#services a[href="/blog/handyman-plymouth-meeting-pa/"]').click();
  await expect(page).toHaveTitle("Honey-Do List Repairs in Plymouth Meeting, PA | LambertWorks");
  await page.goto("/#contact");
  await expect(page.locator("#contact")).toContainText("opens your email app");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("home and article contact links track estimate intent without a conversion", async ({ page }) => {
  await captureAnalytics(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Start My Repair List", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__analyticsEvents)).toEqual([
    ["event", "estimate_start", { placement: "contact_anchor" }],
  ]);
  await page.goto("/blog/drywall-repair-plymouth-meeting-pa/");
  await page.getByRole("link", { name: "Request Estimate", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__analyticsEvents.filter((event) => event[1] === "estimate_start").length)).toBe(2);
  expect(await page.evaluate(() => window.__analyticsEvents.some((event) => event[1] === "generate_lead"))).toBe(false);
});

test("only a valid estimate form records lead intent without personal data", async ({ page }) => {
  await captureAnalytics(page);
  await page.goto("/#contact");
  const submit = page.getByRole("button", { name: "Request My Free Estimate" });
  await submit.click();
  expect(await page.evaluate(() => window.__analyticsEvents.some((event) => event[1] === "generate_lead"))).toBe(false);
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Private Test Name");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("private@example.com");
  await page.getByRole("textbox", { name: "Location", exact: true }).fill("Private Test Address");
  await page.getByRole("textbox", { name: "Preferred timing", exact: true }).fill("Private Test Timing");
  await page.getByRole("textbox", { name: "Project type", exact: true }).fill("DRYWALL REPAIR");
  await page.getByRole("textbox", { name: "Project details", exact: true }).fill("Private Test Details");
  await submit.click();
  await expect.poll(() => page.evaluate(() => window.__analyticsEvents.filter((event) => event[1] === "generate_lead").length)).toBe(1);
  const events = await page.evaluate(() => window.__analyticsEvents);
  expect(events.find((event) => event[1] === "generate_lead")[2]).toEqual({
    currency: "USD", transport_type: "beacon", value: 0, lead_method: "contact_form", project_type: "DRYWALL REPAIR",
  });
  expect(JSON.stringify(events)).not.toMatch(/Private Test|private@example.com/);
});

test("mobile visitors see the service and estimate action before the hero image", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("#introduction h1");
  const action = page.getByRole("link", { name: "Start My Repair List", exact: true });
  const image = page.locator('#introduction img[fetchpriority="high"]');
  await expect(heading).toBeInViewport();
  await expect(action).toBeInViewport();
  const headingBox = await heading.boundingBox();
  const imageBox = await image.boundingBox();
  expect(headingBox.y).toBeLessThan(imageBox.y);
  const actionBox = await action.boundingBox();
  const servicesBox = await page.getByRole("link", { name: "See Repair Services", exact: true }).boundingBox();
  expect(servicesBox.y - actionBox.y - actionBox.height).toBeGreaterThanOrEqual(8);
});

test("existing drywall guide explains estimate photos, finish limits and cited guidance", async ({ page }) => {
  await page.goto("/blog/drywall-repair-plymouth-meeting-pa/");
  await expect(page).toHaveTitle("Drywall Repair Near Plymouth Meeting, PA | LambertWorks");
  await expect(page.getByRole("heading", { name: "How to share photos for a drywall estimate" })).toBeVisible();
  await expect(page.locator("article")).toContainText("in normal lighting");
  await expect(page.locator("article")).toContainText("Write “unknown” instead of guessing at the cause.");
  await expect(page.locator("article")).toContainText("leftover paint label or container");
  await expect(page.locator("article")).toContainText("Photos describe visible conditions; they do not diagnose the cause");
  for (const name of ["USG:", "Sherwin-Williams:", "Gypsum Association:"]) {
    const source = page.getByRole("link", { name: new RegExp(name) });
    await expect(source).toHaveAttribute("target", "_blank");
    await expect(source).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(page.locator("article")).toContainText("The contact form prepares an email");
});

test("client navigation to the guide index matches the prerendered page", async ({ page }) => {
  await page.goto("/blog/drywall-repair-plymouth-meeting-pa/");
  await page.getByRole("link", { name: "All repair guides", exact: true }).click();
  await expect(page).toHaveTitle("Home Repair Guides for Local Homeowners | LambertWorks");
  await expect(page.locator("h1")).toHaveText("Home Repair Guides");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", "https://lambertworks.us/blog/");
  await expect(page.locator("#blog-post-schema")).toHaveCount(0);
  for (const slug of slugs) {
    await expect(page.locator(`main a[href="/blog/${slug}/"]`)).toHaveCount(1);
  }
});

test("guide closing and hero alt are specific to each guide",async ({ page }) => {
  await page.goto("/blog/wood-deck-staining-plymouth-meeting-pa/");
  await expect(page.locator("article")).toContainText("This guide focuses on wood deck staining");
  await expect(page.locator("article")).not.toContainText("This guide focuses on drywall repair");
  const alt = await page.locator("article img[fetchpriority=high]").first().getAttribute("alt");
  expect(alt).toContain("stained");
  expect(alt).not.toMatch(/LambertWorks/);
});

test("deck repair guide shows the rot check and its sources", async ({ page }) => {
  await page.goto("/blog/deck-patio-repair-whitemarsh-conshohocken/");
  await expect(page.getByRole("heading", { name: "How to check deck wood for rot" })).toBeVisible();
  await expect(page.getByRole("link", { name: "NADRA: Deck safety and annual inspections" })).toBeVisible();
});

test("deck staining guide shows the dryness test and its sources", async ({ page }) => {
  await page.goto("/blog/wood-deck-staining-plymouth-meeting-pa/");
  await expect(page.getByRole("heading", { name: "Is the deck dry enough to stain?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "EPA: Chromated arsenicals (CCA)" })).toBeVisible();
});
