import { describe, expect, it } from "vitest";
import {
  LOCKOUT_MS,
  LoginAttemptTracker,
  MAX_FAILED_ATTEMPTS,
} from "../../src/loginAttempts";

const NOW = 1_700_000_000_000;

describe("login lockout", () => {
  it("allows attempts before the limit and counts attempts left", () => {
    const tracker = new LoginAttemptTracker();
    expect(tracker.status("admin@example.com", NOW)).toEqual({
      locked: false,
      retryAfterSeconds: 0,
      attemptsLeft: MAX_FAILED_ATTEMPTS,
    });
    const afterOne = tracker.recordFailure("admin@example.com", NOW);
    expect(afterOne.locked).toBe(false);
    expect(afterOne.attemptsLeft).toBe(MAX_FAILED_ATTEMPTS - 1);
  });

  it("locks the email after 5 failed attempts for 60 seconds", () => {
    const tracker = new LoginAttemptTracker();
    let status = tracker.status("admin@example.com", NOW);
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i += 1) {
      status = tracker.recordFailure("admin@example.com", NOW);
    }
    expect(status.locked).toBe(true);
    expect(status.attemptsLeft).toBe(0);
    expect(status.retryAfterSeconds).toBe(LOCKOUT_MS / 1000);
  });

  it("does not extend the lock when more failures arrive while locked", () => {
    const tracker = new LoginAttemptTracker();
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i += 1) {
      tracker.recordFailure("admin@example.com", NOW);
    }
    const later = tracker.recordFailure("admin@example.com", NOW + 30_000);
    expect(later.locked).toBe(true);
    expect(later.retryAfterSeconds).toBe(30);
  });

  it("unlocks after the lockout window and resets the counter", () => {
    const tracker = new LoginAttemptTracker();
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i += 1) {
      tracker.recordFailure("admin@example.com", NOW);
    }
    const after = tracker.status("admin@example.com", NOW + LOCKOUT_MS);
    expect(after).toEqual({
      locked: false,
      retryAfterSeconds: 0,
      attemptsLeft: MAX_FAILED_ATTEMPTS,
    });
  });

  it("tracks each email separately and ignores email case", () => {
    const tracker = new LoginAttemptTracker();
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i += 1) {
      tracker.recordFailure("Admin@Example.com", NOW);
    }
    expect(tracker.status("admin@example.com", NOW).locked).toBe(true);
    expect(tracker.status("user@example.com", NOW).locked).toBe(false);
  });

  it("a successful login clears the failure counter", () => {
    const tracker = new LoginAttemptTracker();
    tracker.recordFailure("user@example.com", NOW);
    tracker.recordFailure("user@example.com", NOW);
    tracker.recordSuccess("user@example.com");
    expect(tracker.status("user@example.com", NOW).attemptsLeft).toBe(MAX_FAILED_ATTEMPTS);
  });
});
