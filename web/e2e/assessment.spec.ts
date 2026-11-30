import { expect, test, type Page } from "@playwright/test";

const SHOTS = process.env.SHOTS_DIR;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
};

async function fillGaps(page: Page) {
  await page.getByLabel("Charging efficiency").fill("0.9");
  await page.getByLabel("Real-world-to-test ratio (petrol)").fill("0.85");
  await page.getByLabel("Assumption for Petrol kerb weight").fill("1250");
  await page.getByLabel("Assumption for Petrol AC refrigerant charge").fill("500");
}

test("homepage leads into the assessment", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Trace the true environmental impact");
  await shot(page, "01-home");
  await page.getByRole("link", { name: /Assess a vehicle/ }).click();
  await expect(page).toHaveURL(/\/app\/assess\/vehicle/);
  await expect(page.getByRole("status")).toContainText("ILLUSTRATIVE");
});

test("full Nexon petrol vs Nexon.ev flow", async ({ page }) => {
  await page.goto("/app/assess/vehicle");
  await page.getByRole("radio", { name: /Passenger cars/ }).click();
  await page.getByRole("radio", { name: /Compact SUV/ }).click();
  await page.getByRole("checkbox", { name: /Nexon petrol/ }).click();
  await page.getByRole("checkbox", { name: /Nexon\.ev/ }).click();
  await expect(page.getByText("Data pending").first()).toBeVisible();
  await shot(page, "02-vehicle");
  await page.getByRole("button", { name: /Next: parameters/ }).click();

  // Coverage gaps block the run until each is filled with an explicit assumption.
  await expect(page.getByText(/4 inputs still need a source/)).toBeVisible();
  await fillGaps(page);
  await expect(page.getByText("Coverage complete.")).toBeVisible();
  await shot(page, "03-parameters");

  // Validation sits next to the field.
  await page.getByLabel("Charging efficiency").fill("1.4");
  await expect(page.getByText("Must be between 0 and 1 fraction.")).toBeVisible();
  await page.getByLabel("Charging efficiency").fill("0.9");

  await page.getByRole("button", { name: /Next: review/ }).click();
  await expect(page.getByRole("heading", { name: "Review inputs" })).toBeVisible();
  await shot(page, "04-review");
  await page.getByRole("button", { name: /Run assessment/ }).click();

  await expect(page).toHaveURL(/\/app\/results/);
  await expect(page.getByText("EV − petrol difference")).toBeVisible();
  await expect(page.getByLabel("Lifecycle emissions by stage")).toBeVisible();
  await shot(page, "05-results-overview");

  // Clicking a stage opens the Source Inspector with its inputs, and Escape closes it.
  await page.getByRole("button", { name: /Nexon\.ev, Use:/ }).click();
  const drawer = page.getByRole("dialog", { name: /Source Inspector: Use/ });
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText("Central Electricity Authority");
  await shot(page, "06-inspector");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  for (const [tab, check] of [
    ["Lifecycle", "Stage by stage"],
    ["Sensitivity", "What moves the result"],
    ["Assumptions", "Parameters used"],
    ["Sources", "Quality shares by field (V11)"],
  ] as const) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByText(check).first()).toBeVisible();
    await shot(page, `07-results-${tab.toLowerCase()}`);
  }

  // Table view twin exists for every chart.
  await page.getByRole("tab", { name: "Sensitivity" }).click();
  await page.getByRole("button", { name: "Table" }).first().click();
  await expect(page.getByRole("columnheader", { name: "Low bound" })).toBeVisible();

  // Changing an assumption marks results as stale; values persist when navigating back.
  await page.getByRole("button", { name: /Change assumptions/ }).click();
  await expect(page.getByLabel("Charging efficiency")).toHaveValue("0.9");
  await page.getByRole("radio", { name: "High ambition" }).click();
  await page.getByRole("link", { name: "Results" }).click();
  await expect(page.getByText("Assumptions changed since this run.")).toBeVisible();

  // Illustrative runs survive a reload within the tab.
  await page.reload();
  await expect(page.getByText("EV − petrol difference")).toBeVisible();

  await page.getByRole("link", { name: "Compare" }).click();
  await expect(page.getByText("Equivalent scope.")).toBeVisible();
  await shot(page, "08-compare");
});

test("full-chain scenario cannot be assumed away", async ({ page }) => {
  await page.goto("/app/assess/vehicle");
  await page.getByRole("radio", { name: /Passenger cars/ }).click();
  await page.getByRole("radio", { name: /Compact SUV/ }).click();
  await page.getByRole("checkbox", { name: /Nexon\.ev/ }).click();
  await page.getByRole("button", { name: /Next: parameters/ }).click();
  await page.getByLabel("Charging efficiency").fill("0.9");
  await page.getByRole("switch", { name: /Full-chain/ }).check();
  await expect(page.getByText("Indian upstream factor for electricity")).toBeVisible();
  await page.getByRole("button", { name: /Next: review/ }).click();
  await expect(page.getByRole("button", { name: /Run assessment/ })).toBeDisabled();
});

test("database explorer filters by quality label", async ({ page }) => {
  await page.goto("/app/database");
  await page.getByRole("radio", { name: "PROXY" }).click();
  await expect(page.getByRole("row", { name: /Battery production factor/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Grid emission factor/ })).toHaveCount(0);
  await page.getByRole("radio", { name: "SOURCE REQUIRED" }).click();
  await expect(page.getByRole("row", { name: /Charging efficiency/ })).toBeVisible();
  await shot(page, "09-database");
});

test("example loader runs the Nexon pair in two clicks", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("button", { name: /Nexon petrol vs Nexon\.ev/ }).click();
  await expect(page).toHaveURL(/\/app\/assess\/review/);
  await expect(page.getByText("Coverage complete.")).toBeVisible();
  await page.getByRole("button", { name: /Run assessment/ }).click();
  await expect(page.getByText("EV − petrol difference")).toBeVisible();
  await expect(page).toHaveTitle(/Nexon petrol vs Tata Nexon\.ev · MOBIUS/);
});

test("unknown app routes show a 404 inside the shell; gallery renders", async ({ page }) => {
  await page.goto("/app/does-not-exist");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Application" })).toBeVisible();
  await page.goto("/app/dev");
  await expect(page.getByRole("heading", { name: "Component gallery" })).toBeVisible();
  await expect(page.getByLabel("Lifecycle emissions by stage")).toBeVisible();
  await shot(page, "10-gallery");
});

test("skip link reaches the main content", async ({ page }) => {
  await page.goto("/app/database");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

for (const path of ["/", "/app", "/app/assess/vehicle", "/app/database"]) {
  test(`no horizontal scroll at phone width: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await shot(page, `mobile${path.replace(/\//g, "-") || "-home"}`);
  });
}

test("results fit at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/app");
  await page.getByRole("button", { name: /Nexon petrol vs Nexon\.ev/ }).click();
  await page.getByRole("button", { name: /Run assessment/ }).click();
  await expect(page.getByText("EV − petrol difference")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await shot(page, "mobile-results");
});
