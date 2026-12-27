export type Role = "admin" | "user";

export interface DemoUser {
  email: string;
  password: string;
  role: Role;
  name: string;
}

// Demo-only users for the local test app. Never use real credentials like this.
export const DEMO_USERS: DemoUser[] = [
  { email: "admin@example.com", password: "Admin123!", role: "admin", name: "Admin Demo" },
  { email: "user@example.com", password: "User123!", role: "user", name: "User Demo" },
];

export type LoginResult =
  | { ok: true; user: Omit<DemoUser, "password"> }
  | { ok: false; error: string };

export function login(email: string, password: string): LoginResult {
  const found = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!found || found.password !== password) {
    return { ok: false, error: "Invalid email or password" };
  }
  const { password: _ignored, ...user } = found;
  return { ok: true, user };
}

export function canAccessAdmin(role: Role | null): boolean {
  return role === "admin";
}
