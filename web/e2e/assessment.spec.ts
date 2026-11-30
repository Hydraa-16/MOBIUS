import { expect, test, type Page } from "@playwright/test";

const SHOTS = process.env.SHOTS_DIR;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
};

const ledger = (page: Page) => page.getByRole("region", { name: "Result ledger" });

async function pickNexonPair(page: Page) {
  await page.goto("/app");
  await page.getByRole("button", { name: "Choose vehicles" }).first().click();
  const picker = page.getByRole("dialog", { name: "Choose vehicles" });
  await picker.getByRole("radio", { name: /Passenger cars/ }).click();
  await picker.getByRole("radio", { name: /Compact SUV/ }).click();
  await picker.getByRole("checkbox", { name: /Nexon petrol/ }).click();
  await picker.getByRole("checkbox", { name: /Nexon\.ev/ }).click();
  await expect(picker.getByText("DATA PENDING").first()).toBeVisible();
  await shot(page, "02-picker");
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();
}

test("homepage leads into the cockpit", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Trace the true environmental impact");
  await expect(page.getByText("SOURCE REQUIRED").first()).toBeVisible();
  await shot(page, "01-home");
  await page.getByRole("link", { name: /Open the cockpit/ }).first().click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByText("ILLUSTRATIVE").first()).toBeVisible();
});

test("full Nexon petrol vs Nexon.ev simulation", async ({ page }) => {
  await pickNexonPair(page);

  // Coverage gaps block the run until each is sourced or explicitly assumed.
  const run = page.getByRole("button", { name: /Run scenario/ }).first();
  await expect(run).toBeDisabled();
  await expect(page.getByText(/4 inputs need a source/)).toBeVisible();
  await page.getByLabel("Charging efficiency").fill("0.9");
  await page.getByLabel("Real-world-to-test ratio (petrol)").fill("0.85");
  await page.getByLabel("Assumption for Petrol kerb weight").fill("1250");
  await page.getByLabel("Assumption for Petrol AC refrigerant charge").fill("500");
  await expect(page.getByText("Coverage complete.")).toBeVisible();

  // Validation sits next to the field.
  await page.getByLabel("Charging efficiency").fill("1.4");
  await expect(page.getByText("Must be between 0 and 1 fraction.")).toBeVisible();
  await page.getByLabel("Charging efficiency").fill("0.9");
  await shot(page, "03-scenario");

  await run.click();
  await expect(ledger(page).getByText("EV − petrol", { exact: true })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "2 runs up to date" })).toBeVisible();
  await shot(page, "04-results");

  // The stage lens links the ribbon to every chart; clicking opens the Source Inspector.
  const useSeg = page.getByRole("button", { name: /Nexon\.ev, Use:/ });
  await useSeg.hover();
  await expect(page.getByRole("button", { name: "Use", exact: true })).toHaveAttribute("aria-pressed", "true");
  await useSeg.click();
  const drawer = page.getByRole("dialog", { name: /Source Inspector: Use/ });
  await expect(drawer).toContainText("Central Electricity Authority");
  await shot(page, "05-inspector");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  for (const [tab, check] of [
    ["Sensitivity", "What moves the result"],
    ["Inputs & sources", "Quality shares by field (V11)"],
    ["Assumptions", "Parameters used"],
    ["Overview", "Lifecycle ribbon"],
  ] as const) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByText(check).first()).toBeVisible();
    await shot(page, `06-${tab.toLowerCase().replace(/\W+/g, "-")}`);
  }

  // Every chart has a table twin.
  await page.getByRole("region", { name: "Lifecycle ribbon" }).getByRole("button", { name: "Table" }).click();
  await expect(page.getByRole("row", { name: /EoL credits \(separate, not in total\)/ })).toBeVisible();

  // Changing an assumption marks results stale; reload keeps illustrative runs in this tab.
  await page.getByRole("radio", { name: "High ambition" }).click();
  await expect(page.getByText("Scenario changed since this run.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Re-run/ })).toBeEnabled();
  await page.reload();
  await expect(ledger(page).getByText("EV − petrol", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Re-run/ }).click();
  await expect(page.getByText("Scenario changed since this run.")).toBeHidden();
});

test("full-chain scenario cannot be assumed away", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("button", { name: /Load example/ }).click();
  await page.getByRole("switch", { name: /Full chain/ }).check();
  await expect(page.getByText("Indian upstream factor for electricity")).toBeVisible();
  await expect(page.getByRole("button", { name: /Run scenario/ }).first()).toBeDisabled();
});

test("example loader runs the Nexon pair in two clicks", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("button", { name: /Load example/ }).click();
  await expect(page.getByText("Coverage complete.")).toBeVisible();
  await page.getByRole("button", { name: /Run scenario/ }).first().click();
  await expect(ledger(page).getByText("EV − petrol", { exact: true })).toBeVisible();
  await expect(page).toHaveTitle(/Simulation cockpit · MOBIUS/);
});

test("database explorer filters by quality label", async ({ page }) => {
  await page.goto("/app/database");
  await page.getByRole("radio", { name: "PROXY" }).click();
  await expect(page.getByRole("row", { name: /Battery production factor/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Grid emission factor/ })).toHaveCount(0);
  await page.getByRole("radio", { name: "SOURCE REQUIRED" }).click();
  await expect(page.getByRole("row", { name: /Charging efficiency/ })).toBeVisible();
  await shot(page, "07-database");
});

test("old wizard URLs land in the cockpit; 404 and gallery render in the shell", async ({ page }) => {
  await page.goto("/app/assess/parameters");
  await expect(page).toHaveURL(/\/app$/);
  await page.goto("/app/does-not-exist");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Application" })).toBeVisible();
  await page.goto("/app/dev");
  await expect(page.getByRole("heading", { name: "Component gallery" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Lifecycle ribbon" })).toBeVisible();
});

test("skip link reaches the main content", async ({ page }) => {
  await page.goto("/app/database");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

for (const path of ["/", "/app", "/app/database", "/app/methodology"]) {
  test(`no horizontal scroll at phone width: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("results fit at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/app");
  await page.getByRole("button", { name: /Load example/ }).click();
  await page.getByRole("button", { name: /Run scenario/ }).first().click();
  await expect(ledger(page).getByText("EV − petrol", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await shot(page, "08-mobile-results");
});
