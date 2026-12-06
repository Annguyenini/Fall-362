import { expect, test } from "@playwright/test";

test("home page loads inventory data from the configured backend", async ({ page }) => {
  const inventoriesResponsePromise = page.waitForResponse((response) => {
    const requestUrl = new URL(response.url());
    return requestUrl.pathname === "/api/inventories" && response.request().method() === "GET";
  });

  await page.goto("/home");
  await expect(page.getByRole("heading", { name: "Inventory Management" })).toBeVisible();

  const inventoriesResponse = await inventoriesResponsePromise;
  expect(inventoriesResponse.ok()).toBeTruthy();

  const inventories = await inventoriesResponse.json() as { inventory_id: string; location: string }[];
  expect(Array.isArray(inventories)).toBeTruthy();

  await expect(page.getByRole("heading", { name: "Your inventories" })).toBeVisible();
  await expect(page.locator(".inventory-card")).toHaveCount(inventories.length);
});

test("items page loads catalog items from the configured backend", async ({ page }) => {
  const itemsResponsePromise = page.waitForResponse((response) => {
    const requestUrl = new URL(response.url());
    return requestUrl.pathname === "/api/items" && response.request().method() === "GET";
  });

  await page.goto("/items");
  await expect(page.getByRole("heading", { name: "Items", exact: true })).toBeVisible();

  const itemsResponse = await itemsResponsePromise;
  expect(itemsResponse.ok()).toBeTruthy();

  const items = await itemsResponse.json() as { sku: number; title: string; price: number }[];
  expect(Array.isArray(items)).toBeTruthy();

  if (items.length === 0) {
    await expect(page.getByText("No catalog items yet. Add one above.")).toBeVisible();
  } else {
    await expect(page.locator(".catalog-table tbody tr")).toHaveCount(items.length);
  }
});
