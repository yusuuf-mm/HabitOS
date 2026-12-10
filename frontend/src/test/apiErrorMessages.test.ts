import { describe, it, expect } from "vitest";
import { friendlyErrorMessage } from "@/lib/api";

// MOCKED unit tests: pure function checks, no network calls.
describe("friendlyErrorMessage (MOCKED)", () => {
  it("turns 402 into a plain waking-up message", () => {
    expect(friendlyErrorMessage(402, undefined, "Payment Required")).toContain("waking up");
  });

  it("turns 404 into refresh guidance", () => {
    expect(friendlyErrorMessage(404, undefined)).toContain("refresh the page");
  });

  it("turns 405 into form-resend guidance", () => {
    expect(friendlyErrorMessage(405, undefined)).toContain("form couldn't be sent properly");
  });

  it("turns a duplicate-email 409 into sign-in guidance", () => {
    expect(friendlyErrorMessage(409, "Email already registered", "Email already registered")).toContain(
      "already exists. Try signing in"
    );
  });

  it("maps 422 email errors to a plain sentence", () => {
    const detail = [{ loc: ["body", "email"], msg: "value is not a valid email address" }];
    expect(friendlyErrorMessage(422, detail)).toBe("Please enter a valid email address.");
  });

  it("maps 422 password errors to the exact missing rule", () => {
    const upper = [{ loc: ["body", "password"], msg: "Password must contain at least one uppercase letter" }];
    expect(friendlyErrorMessage(422, upper)).toBe("Your password needs at least one capital letter.");
    const digit = [{ loc: ["body", "password"], msg: "Password must contain at least one digit" }];
    expect(friendlyErrorMessage(422, digit)).toBe("Your password needs at least one number.");
    const short = [{ loc: ["body", "password"], msg: "String should have at least 8 characters" }];
    expect(friendlyErrorMessage(422, short)).toBe("Your password needs at least 8 characters.");
  });

  it("keeps a clear daily-limit 429 message", () => {
    const msg = "Daily limit reached for the Plan assistant. Try again tomorrow.";
    expect(friendlyErrorMessage(429, msg, msg)).toBe(msg);
  });

  it("turns 5xx without detail into server-trouble guidance", () => {
    expect(friendlyErrorMessage(503, undefined)).toContain("server is having trouble");
  });

  it("turns network failures (no status) into connection guidance", () => {
    expect(friendlyErrorMessage(undefined, undefined, undefined, "Network Error")).toContain(
      "can't reach the server"
    );
  });

  it("never returns a bare status-code sentence", () => {
    for (const status of [401, 402, 403, 404, 405, 422, 429, 500]) {
      expect(friendlyErrorMessage(status, undefined, `Request failed with status code ${status}`))
        .not.toMatch(/status code \d+/i);
    }
  });
});
