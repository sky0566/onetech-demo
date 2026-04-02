import { test, expect } from "@playwright/test";

test.describe("Shop Frontend", () => {
  test("should show homepage", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.locator("text=ONETECH")).toBeVisible();
    await expect(page.locator("text=热卖商品")).toBeVisible();
  });

  test("should navigate to products page", async ({ page }) => {
    await page.goto("/shop/products");
    await expect(page.locator("text=全部商品")).toBeVisible();
  });

  test("should search for products", async ({ page }) => {
    await page.goto("/shop");
    await page.fill('input[placeholder="搜索商品..."]', "测试");
    await page.keyboard.press("Enter");
    await page.waitForURL(/\/shop\/products\?keyword=/);
    await expect(page).toHaveURL(/keyword=/);
  });

  test("should show cart page", async ({ page }) => {
    await page.goto("/shop/cart");
    await expect(page.locator("text=购物车")).toBeVisible();
  });

  test("should show auth page", async ({ page }) => {
    await page.goto("/shop/auth");
    await expect(page.locator("text=用户登录")).toBeVisible();
  });

  test("should show user center", async ({ page }) => {
    await page.goto("/shop/user");
    await expect(page.locator("text=个人中心").or(page.locator("text=未登录"))).toBeVisible();
  });

  test("should show articles page", async ({ page }) => {
    await page.goto("/shop/articles");
    await expect(page.locator("text=资讯中心")).toBeVisible();
  });
});
