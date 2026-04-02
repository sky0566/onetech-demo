import { test, expect } from "@playwright/test";

test.describe("Admin Login", () => {
  test("should show login page", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.getByText("ONETECH")).toBeVisible();
    await expect(page.getByLabel("管理员账号")).toBeVisible();
    await expect(page.getByLabel("密码")).toBeVisible();
    await expect(page.getByRole("button", { name: "登 录" })).toBeVisible();
  });

  test("should show error for empty fields", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByRole("button", { name: "登 录" }).click();
    await expect(page.getByText("请输入账号")).toBeVisible();
  });

  test("should redirect unauthenticated users to login", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL("**/admin/login");
    await expect(page.getByText("ONETECH")).toBeVisible();
  });
});
