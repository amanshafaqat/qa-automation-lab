/**
 * Failed-login lockout rules.
 *
 * After MAX_FAILED_ATTEMPTS wrong passwords for the same email, further
 * attempts for that email are locked for LOCKOUT_MS. A successful login
 * clears the counter. Time is passed in by the caller so the rules stay
 * pure and unit-testable without fake timers.
 */
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MS = 60_000;

interface AttemptState {
  failures: number;
  lockedUntil: number;
}

export interface LockStatus {
  locked: boolean;
  /** Whole seconds left on the lock, 0 when not locked. */
  retryAfterSeconds: number;
  /** Failed attempts still allowed before the next lock, 0 while locked. */
  attemptsLeft: number;
}

export class LoginAttemptTracker {
  private readonly state = new Map<string, AttemptState>();

  constructor(
    private readonly maxFailedAttempts: number = MAX_FAILED_ATTEMPTS,
    private readonly lockoutMs: number = LOCKOUT_MS,
  ) {}

  private key(email: string): string {
    return email.trim().toLowerCase();
  }

  /** Current lock status for an email. An expired lock resets the counter. */
  status(email: string, now: number): LockStatus {
    const entry = this.state.get(this.key(email));
    if (!entry) {
      return { locked: false, retryAfterSeconds: 0, attemptsLeft: this.maxFailedAttempts };
    }
    if (entry.lockedUntil > now) {
      return {
        locked: true,
        retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
        attemptsLeft: 0,
      };
    }
    if (entry.lockedUntil > 0) {
      // Lock has expired: start again with a clean counter.
      this.state.delete(this.key(email));
      return { locked: false, retryAfterSeconds: 0, attemptsLeft: this.maxFailedAttempts };
    }
    return {
      locked: false,
      retryAfterSeconds: 0,
      attemptsLeft: Math.max(0, this.maxFailedAttempts - entry.failures),
    };
  }

  /** Record one failed login and return the new status. */
  recordFailure(email: string, now: number): LockStatus {
    const current = this.status(email, now);
    if (current.locked) return current;
    const key = this.key(email);
    const entry = this.state.get(key) ?? { failures: 0, lockedUntil: 0 };
    entry.failures += 1;
    if (entry.failures >= this.maxFailedAttempts) {
      entry.lockedUntil = now + this.lockoutMs;
    }
    this.state.set(key, entry);
    return this.status(email, now);
  }

  /** A successful login clears the failure counter for that email. */
  recordSuccess(email: string): void {
    this.state.delete(this.key(email));
  }
}
