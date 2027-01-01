import assert from "node:assert/strict";
import test from "node:test";
import {
  adobe,
  adobeCapabilities,
  adobeEngagements,
  adobeFaqs,
  adobeNetworkCapabilities,
  adobeReasons,
  adobeSteps,
} from "./adobe";

const published = JSON.stringify({
  adobe,
  adobeCapabilities,
  adobeEngagements,
  adobeFaqs,
  adobeNetworkCapabilities,
  adobeReasons,
  adobeSteps,
});

test("Adobe CTAs use the intro booking page and keep the contact form secondary", () => {
  assert.equal(adobe.path, "/adobe");
  assert.equal(adobe.bookHref, "/book/adobe-intro");
  assert.equal(adobe.enquiryCtaLabel, "Book a 20-minute intro");
  assert.equal(adobe.enquiryHref, "/contact?help=adobe&source=adobe");
  assert.equal(adobe.contactEmail, "jaivin@avasaralab.com");
  assert.match(adobe.emailCtaHref, /^mailto:jaivin@avasaralab\.com/);
  assert.equal(published.includes("calendly.com"), false);
  assert.equal(published.includes("orderdesk"), false);
});

test("published Adobe copy stays independent, unnamed, and uninflated", () => {
  assert.match(adobe.disclaimer, /not affiliated with or endorsed by Adobe/);
  assert.match(adobe.credentials, /three-time Adobe Certified Expert/);
  assert.match(adobe.credentials, /5\+ years/);
  assert.match(adobe.credentials, /vetted network of Adobe specialists/);
  assert.equal(adobeFaqs[0]?.q, "Are you an Adobe partner?");
  assert.match(adobeFaqs[0]?.a ?? "", /^No\./);

  for (const banned of [
    "certified partner",
    "Adobe Solution Partner",
    "Adobe endorsed",
    "official Adobe",
    "Accenture",
    "Infosys",
    "Carelon",
    "testimonial",
    "case study",
  ]) {
    assert.equal(published.toLowerCase().includes(banned.toLowerCase()), false, banned);
  }
});

test("fixed-scope health check publishes the approved starting price", () => {
  const fixed = adobeEngagements.find((item) => item.id === "fixed");
  assert.ok(fixed);
  assert.match(fixed.text, /from \$3,500/);
  assert.match(fixed.text, /1–2 weeks/);
  assert.match(fixed.text, /Journey Build Sprint in 2 weeks/);
});
