import { expect, test } from "@playwright/test";

test("live synthetic pair reaches results and sensitivity", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/app?data=live");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.goto("/app?data=live");
  await expect(page.getByRole("radio", { name: /Passenger cars/ })).toBeVisible();
  await page.getByRole("radio", { name: /Passenger cars/ }).click();
  await page.getByRole("radio", { name: /Compact SUV/ }).click();
  await page.getByRole("checkbox", { name: /Synthetic Browser reference SUV petrol/ }).click();
  await page.getByRole("checkbox", { name: /Synthetic Browser reference SUV/ }).last().click();
  await expect(page.getByTitle("Dataset version these runs use")).toContainText("synthetic-browser-v1");
  await page.getByRole("button", { name: "Next: Scenario" }).click();
  await page.getByRole("button", { name: "Next: Missing data" }).click();
  await expect(page.getByText("Complete · 0 assumed")).toBeVisible();
  await page.getByRole("button", { name: /Run scenario/ }).first().click();
  await expect(page.getByRole("region", { name: "Result ledger" }).getByText("EV − petrol", { exact: true })).toBeVisible({ timeout: 120_000 });
  await expect(page.getByText(/Illustrative data: not MOBIUS results, do not quote/)).toBeVisible();
  await page.getByRole("tab", { name: "Sensitivity" }).click();
  await expect(page.getByText("What moves the result")).toBeVisible();
  await page.getByRole("tab", { name: "Inputs & sources" }).click();
  await expect(page.getByText("Quality shares by field (V11)")).toBeVisible();
});
