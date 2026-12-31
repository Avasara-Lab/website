import assert from "node:assert/strict";
import test from "node:test";
import { handleLaunchListRequest } from "./launch-list-handler";
import { launchListMessages, launchListOutcome, parseLaunchListSignup } from "./launch-list";
import { ResendSendError } from "./mailer";
import { createMemoryRateLimiter, type RateLimiter } from "./rate-limit";

function request(body: unknown, headers: Record<string, string> = {}) {
  const raw = typeof body === "string" ? body : JSON.stringify(body);
  return new Request("http://localhost/api/launch-list", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.10",
      ...headers,
    },
    body: raw,
  });
}

function allowingLimiter(): RateLimiter {
  return { async consume() { return { allowed: true, retryAfterSeconds: 0 }; } };
}

test("an invalid email is rejected and no mail is sent", async () => {
  let calls = 0;
  const response = await handleLaunchListRequest(request({ email: "not-an-email" }), {
    limiter: allowingLimiter(),
    mailer: { async send() { calls += 1; return { id: "should-not-send" }; } },
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.subscribed, false);
  assert.equal(body.email, launchListMessages.invalidEmail);
  assert.equal(calls, 0);
});

test("a filled honeypot is discarded without sending", async () => {
  let calls = 0;
  const response = await handleLaunchListRequest(
    request({ email: "reader@example.com", company_website: "https://spam.test" }),
    {
      limiter: allowingLimiter(),
      mailer: { async send() { calls += 1; return { id: "should-not-send" }; } },
    },
  );
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.subscribed, false);
  assert.equal(body.accepted, true);
  assert.equal(calls, 0);
});

test("missing mail configuration is unavailable in production", async () => {
  const response = await handleLaunchListRequest(request({ email: "reader@example.com" }), {
    limiter: allowingLimiter(),
    mailer: null,
    allowUnconfigured: false,
  });
  const body = await response.json();
  assert.equal(response.status, 503);
  assert.equal(body.subscribed, false);
  assert.equal(body.message, launchListMessages.unavailable);
});

test("missing mail configuration is accepted in development without claiming delivery", async () => {
  const response = await handleLaunchListRequest(request({ email: "Reader@Example.com" }), {
    limiter: allowingLimiter(),
    mailer: null,
    allowUnconfigured: true,
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.subscribed, true);
  assert.equal(body.delivery, "skipped");
  assert.equal(launchListOutcome(response.status, body).type, "joined");
});

test("a signup is subscribed only after the provider returns a message id", async () => {
  const sent: string[] = [];
  const response = await handleLaunchListRequest(request({ email: "Reader@Example.com" }), {
    limiter: allowingLimiter(),
    now: () => new Date("2026-12-28T00:00:00.000Z"),
    mailer: {
      async send(email, submittedAt) {
        sent.push(`${email}|${submittedAt}`);
        return { id: "msg_123" };
      },
    },
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(body, { subscribed: true });
  assert.deepEqual(sent, ["reader@example.com|2026-12-28T00:00:00.000Z"]);
});

test("a provider error does not claim the signup was stored", async () => {
  const response = await handleLaunchListRequest(request({ email: "reader@example.com" }), {
    limiter: allowingLimiter(),
    mailer: {
      async send() {
        throw new ResendSendError({
          message: "The domain is not verified",
          name: "validation_error",
          statusCode: 403,
        });
      },
    },
  });
  const body = await response.json();
  assert.equal(response.status, 502);
  assert.equal(body.subscribed, false);
  assert.deepEqual(body.reason, { name: "validation_error", statusCode: 403 });
  assert.equal(JSON.stringify(body).includes("domain is not verified"), false);
});

test("parseLaunchListSignup normalizes a valid address", () => {
  const parsed = parseLaunchListSignup({ email: "  Avery@Example.com " });
  assert.equal(parsed.ok, true);
  if (parsed.ok) assert.equal(parsed.signup.email, "avery@example.com");
});

test("the memory limiter still rejects a burst", async () => {
  const limiter = createMemoryRateLimiter({ limit: 1, windowMs: 60_000 });
  const mailer = { async send() { return { id: "msg_ok" }; } };
  const first = await handleLaunchListRequest(request({ email: "one@example.com" }), { limiter, mailer });
  const second = await handleLaunchListRequest(request({ email: "two@example.com" }), { limiter, mailer });
  assert.equal(first.status, 200);
  assert.equal(second.status, 429);
});
