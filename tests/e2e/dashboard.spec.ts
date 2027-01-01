import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

test("run QA checks shows pass results and count", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByRole("button", { name: "Run QA checks" }).click();
  await expect(page.locator("#check-summary")).toHaveText("12 of 12 checks passed");
  await expect(page.getByText("PASS Admin login succeeds")).toBeVisible();
  await expect(page.getByText("PASS SQL injection password does not log in")).toBeVisible();
});

test("add test case, mark pass, filter and stats update", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByLabel("Test case title").fill("Checkout button works");
  await page.getByRole("button", { name: "Add test case" }).click();
  const item = page.locator(".item", { hasText: "Checkout button works" });
  await expect(item).toBeVisible();
  await expect(page.locator("#stat-tests")).toHaveText("4");
  await item.getByRole("button", { name: "Mark pass" }).click();
  await expect(item.getByText("Passed")).toBeVisible();
  await expect(page.locator("#stat-passed")).toHaveText("1");
  await page.getByLabel("Filter test cases").selectOption("fail");
  await expect(page.getByText("Checkout button works")).toBeHidden();
  await page.getByLabel("Filter test cases").selectOption("pass");
  await expect(page.getByText("Checkout button works")).toBeVisible();
});

test("test case title with script text does not execute", async ({ page }) => {
  let dialogFired = false;
  page.on("dialog", async (dialog) => { dialogFired = true; await dialog.dismiss(); });
  await login(page, "user@example.com", "User123!");
  await page.getByLabel("Test case title").fill("<script>alert(1)</script>");
  await page.getByRole("button", { name: "Add test case" }).click();
  await expect(page.getByText("<script>alert(1)</script>")).toBeVisible();
  expect(dialogFired).toBe(false);
});

test("report bug, change status to fixed, open bug count updates", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByLabel("Bug title").fill("Error text is unclear");
  await page.getByLabel("Bug details").fill("Login with wrong password");
  await page.getByRole("button", { name: "Report bug" }).click();
  const item = page.locator(".item", { hasText: "Error text is unclear" });
  await expect(item).toBeVisible();
  await expect(page.locator("#stat-bugs")).toHaveText("1");
  await item.getByLabel(/Bug status/).selectOption("Fixed");
  await expect(item.getByText("Fixed")).toBeVisible();
  await expect(page.locator("#stat-bugs")).toHaveText("0");
});

test("empty bug title shows validation", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByRole("button", { name: "Report bug" }).click();
  await expect(page.locator("#bug-error")).toHaveText("Bug title is required");
});

test("admin sees demo users and can reset saved data", async ({ page }) => {
  await login(page, "admin@example.com", "Admin123!");
  await expect(page.getByText("Admin panel")).toBeVisible();
  await expect(page.getByText("user@example.com - role: user")).toBeVisible();
  await page.getByLabel("Bug title").fill("Temp bug");
  await page.getByRole("button", { name: "Report bug" }).click();
  await expect(page.locator("#stat-bugs")).toHaveText("1");
  await page.getByRole("button", { name: "Reset all saved data" }).click();
  await expect(page.getByText("Saved data reset.")).toBeVisible();
  await expect(page.locator("#stat-bugs")).toHaveText("0");
  await expect(page.getByText("No bugs reported yet.")).toBeVisible();
});

test("saved test cases survive reload after login again", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByLabel("Test case title").fill("Saved case check");
  await page.getByRole("button", { name: "Add test case" }).click();
  await page.reload();
  await page.getByLabel("Email").fill("user@example.com");
  await page.getByLabel("Password").fill("User123!");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Saved case check")).toBeVisible();
});

test("export QA report downloads a CSV with test cases and bugs", async ({ page }) => {
  await login(page, "user@example.com", "User123!");
  await page.getByLabel("Bug title").fill("=2+2 formula title");
  await page.getByRole("button", { name: "Report bug" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export QA report (CSV)" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("qa-report.csv");
  await expect(page.locator("#export-message")).toContainText("3 test cases, 1 bugs");
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const csv = Buffer.concat(chunks).toString("utf8");
  expect(csv).toContain("section,title,area_or_severity,status,details");
  expect(csv).toContain("test_case,Admin can log in,Login,not-run,");
  expect(csv).toContain("bug,'=2+2 formula title,Medium,Open,");
});
