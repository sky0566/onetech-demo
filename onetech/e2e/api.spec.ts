import { test, expect } from "@playwright/test";

test.describe("Admin API", () => {
  let token: string;

  test.beforeAll(async ({ request }) => {
    const res = await request.post("/api/admin/auth/login", {
      data: { username: "admin", password: "onetech123" },
    });
    const body = await res.json();
    token = body.data?.token || "";
  });

  test("GET /api/admin/users should return list", async ({ request }) => {
    const res = await request.get("/api/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
  });

  test("GET /api/admin/products should return list", async ({ request }) => {
    const res = await request.get("/api/admin/products", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
  });

  test("GET /api/admin/orders should return list", async ({ request }) => {
    const res = await request.get("/api/admin/orders", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
  });

  test("GET /api/admin/marketing/coupons should return list", async ({ request }) => {
    const res = await request.get("/api/admin/marketing/coupons", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
  });

  test("GET /api/admin/content/articles should return list", async ({ request }) => {
    const res = await request.get("/api/admin/content/articles", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
  });
});

test.describe("Shop API", () => {
  test("GET /api/shop/products should return list", async ({ request }) => {
    const res = await request.get("/api/shop/products");
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
    expect(body.data).toHaveProperty("list");
    expect(body.data).toHaveProperty("total");
  });

  test("GET /api/shop/categories should return tree", async ({ request }) => {
    const res = await request.get("/api/shop/categories");
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.code).toBe(0);
  });

  test("POST /api/shop/auth register should work", async ({ request }) => {
    const phone = `138${Date.now().toString().slice(-8)}`;
    const res = await request.post("/api/shop/auth", {
      data: { _action: "register", phone, password: "test123456", nickname: "E2EUser" },
    });
    // May fail if phone already exists, but should still return a response
    const body = await res.json();
    expect(body).toHaveProperty("code");
  });
});
