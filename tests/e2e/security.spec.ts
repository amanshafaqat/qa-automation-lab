import { expect, test } from "@playwright/test";

test("XSS payload in email does not execute and is rejected", async ({ page }) => {
  let dialogFired = false;
  page.on("dialog", async (dialog) => {
    dialogFired = true;
    await dialog.dismiss();
  });
  await page.goto("/");
  await page.getByLabel("Email").fill('"><script>alert(1)</script>');
  await page.getByLabel("Password").fill("Admin123!");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.locator("#email-error")).toHaveText("Enter a valid email");
  expect(dialogFired).toBe(false);
});

test("SQL injection attempt does not log in", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("' OR '1'='1");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
  await expect(page.getByText("Admin panel")).toBeHidden();
});

test("admin panel stays hidden before login", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Admin panel")).toBeHidden();
  await expect(page.getByText("Dashboard")).toBeHidden();
});
