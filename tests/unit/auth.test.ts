import { describe, expect, it } from "vitest";
import { canAccessAdmin, login } from "../../src/auth";
import { isValidLoginForm, validateLoginForm } from "../../src/validation";

describe("login", () => {
  it("logs in an admin with correct credentials", () => {
    const result = login("admin@example.com", "Admin123!");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.user.role).toBe("admin");
  });

  it("logs in a normal user and is case-insensitive on email", () => {
    const result = login("USER@example.com", "User123!");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.user.role).toBe("user");
  });

  it("rejects a wrong password without leaking which field failed", () => {
    expect(login("admin@example.com", "wrong-password")).toEqual({
      ok: false,
      error: "Invalid email or password",
    });
  });

  it("rejects an unknown email", () => {
    expect(login("nobody@example.com", "Admin123!").ok).toBe(false);
  });
});

describe("RBAC", () => {
  it("only admins can access the admin area", () => {
    expect(canAccessAdmin("admin")).toBe(true);
    expect(canAccessAdmin("user")).toBe(false);
    expect(canAccessAdmin(null)).toBe(false);
  });
});

describe("validateLoginForm", () => {
  it("requires email and password", () => {
    expect(validateLoginForm("", "")).toEqual({
      email: "Email is required",
      password: "Password is required",
    });
  });

  it("rejects a malformed email and a short password", () => {
    const errors = validateLoginForm("not-an-email", "short");
    expect(errors.email).toBe("Enter a valid email");
    expect(errors.password).toContain("at least 8");
  });

  it("accepts a valid form", () => {
    expect(isValidLoginForm("user@example.com", "User123!")).toBe(true);
  });
});
