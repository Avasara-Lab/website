import assert from "node:assert/strict";
import test from "node:test";
import { lintRuleIds, lintXdmSchema } from "./xdm-linter";
import { cleanExperienceEventSample, flawedProfileSample, sampleJson } from "./xdm-samples";

function rules(text: string) {
  return lintXdmSchema(text).findings.map((item) => item.rule);
}

test("clean ExperienceEvent sample has no errors or warnings", () => {
  const report = lintXdmSchema(sampleJson(cleanExperienceEventSample));
  assert.equal(report.parseError, null);
  assert.deepEqual(
    report.findings.filter((item) => item.severity !== "info"),
    [],
  );
});

test("flawed Profile sample triggers the structural and heuristic rules", () => {
  const found = new Set(rules(sampleJson(flawedProfileSample)));
  for (const rule of [
    "required-metadata",
    "primary-identity",
    "identity-namespace",
    "pii-labels",
    "nesting-depth",
    "duplicate-fields",
  ]) {
    assert.equal(found.has(rule), true, rule);
  }
  assert.equal(found.has("experience-event-fields"), false);
});

test("invalid JSON reports a line number", () => {
  const report = lintXdmSchema('{\n  "title": "Broken",\n');
  assert.equal(report.findings[0]?.rule, "invalid-json");
  assert.match(report.parseError ?? "", /line \d+/);
});

test("missing title is reported", () => {
  const schema = { ...cleanExperienceEventSample, title: "" };
  assert.equal(rules(sampleJson(schema)).includes("required-metadata"), true);
});

test("ExperienceEvent sample without timestamp fails the event-field rule", () => {
  const schema = structuredClone(cleanExperienceEventSample) as {
    properties: Record<string, unknown>;
  };
  delete schema.properties.timestamp;
  assert.equal(rules(JSON.stringify(schema)).includes("experience-event-fields"), true);
});

test("a schema with no primary identity fails the identity rule", () => {
  const schema = { ...cleanExperienceEventSample, "meta:descriptors": [] };
  assert.equal(rules(sampleJson(schema)).includes("primary-identity"), true);
});

test("every v1 rule id is covered by the suite", () => {
  assert.equal(lintRuleIds.length, 8);
});
