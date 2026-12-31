import assert from "node:assert/strict";
import test from "node:test";
import { blogPostBySlug, listBlogPosts } from "./blog";

test("blog lists both published drafts with SEO fields and reading time", () => {
  const posts = listBlogPosts();
  assert.equal(posts.length, 2);
  const po = blogPostBySlug("hidden-cost-manual-po-entry-erp");
  const ajo = blogPostBySlug("ajo-offer-decisioning-implementation-checklist");
  assert.ok(po);
  assert.ok(ajo);
  assert.equal(po.seoTitle, "The Hidden Cost of Manual PO Entry Into Your ERP");
  assert.equal(ajo.seoTitle, "Adobe Journey Optimizer Offer Decisioning Checklist");
  assert.equal(po.ctaHref, "/orderdesk");
  assert.equal(ajo.ctaHref, "/adobe");
  assert.match(po.contactHref, /source=blog-hidden-cost-manual-po-entry-erp/);
  assert.match(ajo.contactHref, /source=blog-ajo-offer-decisioning-implementation-checklist/);
  assert.ok(po.readingMinutes >= 1);
  assert.ok(ajo.readingMinutes >= 1);
});

test("blog HTML keeps source links and the independent Adobe statement", () => {
  const po = blogPostBySlug("hidden-cost-manual-po-entry-erp");
  const ajo = blogPostBySlug("ajo-offer-decisioning-implementation-checklist");
  assert.ok(po);
  assert.ok(ajo);
  assert.match(po.html, /href="https:\/\/www\.bls\.gov\/oes\/tables\.htm"/);
  assert.match(po.html, /href="https:\/\/www\.apqc\.org\//);
  assert.match(ajo.html, /href="https:\/\/experienceleague\.adobe\.com\//);
  assert.match(ajo.markdown, /Avasara Lab is an independent technology firm and is not an Adobe partner/);
  assert.equal(ajo.markdown.includes("Accenture"), false);
  assert.equal(ajo.markdown.includes("Rakesh"), false);
});
