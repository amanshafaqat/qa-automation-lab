import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("admin sees the admin panel", async ({ page }) => {
  await login(page, "admin@example.com", "Admin123!");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Admin panel")).toBeVisible();
  await expect(page.locator("#role")).toHaveText("admin");
});

test("normal user does not see the admin panel", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await expect(page.getByText("My workspace")).toBeVisible();
  await expect(page.getByText("Admin panel")).toBeHidden();
});

test("wrong password shows one generic error", async ({ page }) => {
  await login(page, "admin@example.com", "wrong-password");
  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
});

test("empty form shows field validation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.locator("#email-error")).toHaveText("Email is required");
  await expect(page.locator("#password-error")).toHaveText("Password is required");
});

test("logout returns to the login form", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});
