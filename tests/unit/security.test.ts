import { describe, expect, it } from "vitest";
import { canAccessAdmin, login } from "../../src/auth";
import { validateLoginForm } from "../../src/validation";

/**
 * Security-focused cases: the login form is the attack surface,
 * so we test what an attacker would try, not only happy paths.
 */
describe("security: input validation", () => {
  it("rejects XSS payloads in the email field", () => {
    const payloads = [
      "<script>alert(1)</script>@example.com",
      '"><img src=x onerror=alert(1)>',
      "user@example.com<script>alert(1)</script>",
    ];
    for (const payload of payloads) {
      expect(validateLoginForm(payload, "Admin123!").email).toBe("Enter a valid email");
    }
  });

  it("rejects SQL-injection style emails", () => {
    expect(validateLoginForm("' OR '1'='1", "Admin123!").email).toBe("Enter a valid email");
    expect(login("' OR '1'='1' --", "anything").ok).toBe(false);
  });

  it("does not authenticate with empty or whitespace credentials", () => {
    expect(login("", "").ok).toBe(false);
    expect(login("   ", "   ").ok).toBe(false);
    expect(login("admin@example.com", "").ok).toBe(false);
  });
});

describe("security: auth failure behaviour", () => {
  it("gives the same generic error for unknown user and wrong password", () => {
    const unknown = login("ghost@example.com", "Admin123!");
    const wrongPassword = login("admin@example.com", "Wrong123!");
    expect(unknown).toEqual(wrongPassword);
  });

  it("never returns the password in the user object", () => {
    const result = login("admin@example.com", "Admin123!");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.user).not.toHaveProperty("password");
  });
});

describe("security: RBAC", () => {
  it("a normal user cannot reach admin features", () => {
    const result = login("user@example.com", "User123!");
    expect(result.ok).toBe(true);
    if (result.ok) expect(canAccessAdmin(result.user.role)).toBe(false);
  });
});
