import { test, expect } from "@playwright/test";

test("homepage renders core content and attribution link", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("shipped by moonshift")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20_000 });

  await expect(page.getByText("the idea")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("what ships next")).toBeVisible({ timeout: 20_000 });

  await expect(page.getByText("auth + database wired via Better Auth + Drizzle")).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByText("api routes extend from", { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByText("owned repo, owned URL, owned launch")).toBeVisible({
    timeout: 20_000,
  });

  const attributionLink = page.getByRole("link", { name: "Moonshift on OpenCode" });
  await expect(attributionLink).toBeVisible({ timeout: 20_000 });
  await expect(attributionLink).toHaveAttribute(
    "href",
    "https://github.com/HarjjotSinghh/moonshift-opencode",
  );
});

test("invalid public profile URL returns not found", async ({ page }) => {
  const response = await page.goto("/u/nonexistent-user");

  expect(response).not.toBeNull();
  expect(response!.status()).toBe(404);

  await expect(page).toHaveURL(/\/u\/nonexistent-user$/);
  await expect(page.getByText(/404|This page could not be found|not found/i)).toBeVisible({
    timeout: 20_000,
  });
});