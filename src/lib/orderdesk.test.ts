import assert from "node:assert/strict";
import test from "node:test";
import { orderdesk, orderdeskTiers } from "./orderdesk";

test("the demo CTA opens the OrderDesk booking page and contact stays secondary", () => {
  assert.equal(orderdesk.demoCtaHref, "/book/orderdesk-demo");
  assert.equal(orderdesk.emailCtaHref, "/contact?help=automation&source=orderdesk");
  assert.equal(orderdesk.emailCtaLabel, "Discuss Your Project");
  assert.equal(orderdesk.contactEmail, "jaivin@avasaralab.com");
  assert.equal(orderdesk.ccEmail, "theraqeshsuthar@gmail.com");
});

test("published prices match the OrderDesk sheet and omit internal notes", () => {
  assert.deepEqual(
    orderdeskTiers.map((tier) => [tier.id, tier.price]),
    [
      ["starter", "$950"],
      ["pilot", "$1,500"],
      ["core", "$750"],
      ["growth", "$1,500"],
    ],
  );
  const published = JSON.stringify({ orderdesk, orderdeskTiers });
  for (const banned of ["Wise", "Skydo", "PayPal", "Paddle", "Stripe", "gross margin", "unit economics"]) {
    assert.equal(published.includes(banned), false, banned);
  }
});
