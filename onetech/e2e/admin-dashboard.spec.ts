import { test, expect } from "@playwright/test";

test.describe("Admin Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto("/admin/login");
    await page.fill('input[type="text"]', "admin");
    await page.fill('input[type="password"]', "onetech123");
    await page.click('button:has-text("登录")');
    await page.waitForURL(/\/admin/, { timeout: 10000 });
  });

  test("should show dashboard", async ({ page }) => {
    await expect(page.locator("text=控制台").first()).toBeVisible();
  });

  test("should navigate to users page", async ({ page }) => {
    await page.click("text=用户管理");
    await page.waitForURL(/\/admin\/users/);
    await expect(page).toHaveURL(/\/admin\/users/);
  });

  test("should navigate to products page", async ({ page }) => {
    await page.click("text=商品管理");
    await page.waitForURL(/\/admin\/products/);
    await expect(page).toHaveURL(/\/admin\/products/);
  });

  test("should navigate to orders page", async ({ page }) => {
    await page.click("text=订单管理");
    await page.waitForURL(/\/admin\/orders/);
    await expect(page).toHaveURL(/\/admin\/orders/);
  });
});
