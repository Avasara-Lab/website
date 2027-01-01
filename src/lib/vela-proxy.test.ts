import assert from "node:assert/strict";
import test from "node:test";
import { rewriteVelaLocation, velaOrigin } from "./vela-proxy";

test("VELA_ORIGIN defaults to the published Vela app and can be overridden", () => {
  const previous = process.env.VELA_ORIGIN;
  delete process.env.VELA_ORIGIN;
  assert.equal(velaOrigin(), "https://vela-by-avasaralab.apps.grok.bot");
  process.env.VELA_ORIGIN = "https://example.test/";
  assert.equal(velaOrigin(), "https://example.test");
  if (previous === undefined) delete process.env.VELA_ORIGIN;
  else process.env.VELA_ORIGIN = previous;
});

test("upstream redirects stay under /vela", () => {
  const origin = "https://vela-by-avasaralab.apps.grok.bot";
  assert.equal(rewriteVelaLocation(`${origin}/vela/login`, origin), "/vela/login");
  assert.equal(rewriteVelaLocation(`${origin}/login`, origin), "/vela/login");
  assert.equal(rewriteVelaLocation("/dashboard", origin), "/vela/dashboard");
  assert.equal(rewriteVelaLocation("https://accounts.google.com/o/oauth2/v2/auth", origin), "https://accounts.google.com/o/oauth2/v2/auth");
});
