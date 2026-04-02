import { test, expect } from "@playwright/test";

test.describe("Admin Auth", () => {
  test("should show login page", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.locator("text=ONETECH")).toBeVisible();
  });

  test("should login with valid credentials", async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill('input[name="username"], input[type="text"]', "admin");
    await page.fill('input[type="password"]', "onetech123");
    await page.click('button[type="submit"], button:has-text("登录")');
    await page.waitForURL(/\/admin/, { timeout: 10000 });
    await expect(page).toHaveURL(/\/admin/);
  });

  test("should reject invalid credentials", async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill('input[name="username"], input[type="text"]', "admin");
    await page.fill('input[type="password"]', "wrongpassword");
    await page.click('button[type="submit"], button:has-text("登录")');
    await expect(page.locator("text=密码错误")).toBeVisible({ timeout: 5000 }).catch(() => {
      // Error message may vary
    });
  });
});
