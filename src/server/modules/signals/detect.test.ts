import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_AS_OF, GROUND_TRUTH, buildSyntheticRecords } from "@/server/demo/synthetic-company";
import type { MemoryEventInput } from "@/server/domain";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseCsv } from "@/server/modules/ingestion/parse";
import { detectSignals, evidenceExcerpt } from "@/server/modules/signals/detect";
import { buildOpportunities } from "@/server/modules/opportunities/generate";

function asEvents(records = buildSyntheticRecords()): MemoryEventInput[] {
  return records.map((record, index) => ({
    id: record.externalId || `event-${index}`,
    type: record.type,
    occurredAt: new Date(record.occurredAt),
    title: record.title,
    body: record.body,
    attributes: record.attributes,
  }));
}

test("deterministic detectors find the synthetic ground truth and ignore the injected instruction", () => {
  const signals = detectSignals(asEvents(), DEMO_AS_OF);
  const byFingerprint = new Map(signals.map((signal) => [signal.fingerprint, signal]));
  assert.equal(byFingerprint.get("repeated_support_question:password_reset")?.frequency, GROUND_TRUTH.repeatedQuestions.password_reset);
  assert.equal(byFingerprint.get("repeated_support_question:invoice_copy")?.frequency, GROUND_TRUTH.repeatedQuestions.invoice_copy);
  assert.equal(byFingerprint.get("repeated_support_question:api_rate_limit")?.frequency, GROUND_TRUTH.repeatedQuestions.api_rate_limit);
  assert.equal(byFingerprint.get("repeated_support_question:workspace_sso")?.frequency, GROUND_TRUTH.repeatedQuestions.workspace_sso);
  assert.equal(byFingerprint.get("delayed_sales_followup:proposal")?.frequency, GROUND_TRUTH.delayedDeals);
  assert.equal(byFingerprint.get("repetitive_reporting:weekly_status_report")?.frequency, GROUND_TRUTH.manualReports);
  assert.equal(signals.every((signal) => signal.detectionMethod === "deterministic"), true);
  assert.equal(signals.some((signal) => signal.fingerprint.includes("one_off")), false);
  assert.equal(signals.some((signal) => signal.description.includes("9999")), false);
  const reporting = byFingerprint.get("repetitive_reporting:weekly_status_report");
  assert.equal(reporting?.supportingEventIds.length, GROUND_TRUTH.meetingsMentioningReports);
});

test("realistic support csv produces three distinct signals and opportunities", () => {
  const csv = readFileSync(path.join(process.cwd(), "src/server/modules/ingestion/fixtures/realistic-ops-signals.csv"), "utf8");
  const events = parseCsv(csv).map((record, index) => ({
    id: `event-${index}`,
    type: record.type,
    occurredAt: new Date(record.occurredAt),
    title: record.title,
    body: record.body,
    attributes: record.attributes,
  }));
  const signals = detectSignals(events, new Date("2026-12-28T00:00:00.000Z"));
  assert.deepEqual(signals.map((signal) => signal.fingerprint).sort(), [
    "repeated_support_question:appointment_reschedule",
    "repeated_support_question:invoice_reconciliation",
    "repeated_support_question:quote_followup",
  ]);
  assert.equal(signals.find((signal) => signal.fingerprint.endsWith("quote_followup"))?.frequency, 6);
  assert.equal(signals.find((signal) => signal.fingerprint.endsWith("appointment_reschedule"))?.frequency, 5);
  assert.equal(signals.find((signal) => signal.fingerprint.endsWith("invoice_reconciliation"))?.frequency, 5);
  const opportunities = buildOpportunities(signals);
  assert.equal(opportunities.length, 3);
  assert.equal(new Set(opportunities.map((item) => item.sourceKey)).size, 3);
  assert.equal(opportunities.every((item) => item.signalFingerprints.length === 1), true);
});

test("evidence excerpts do not repeat the title or add stray punctuation", () => {
  const body = "Can I reschedule my Thursday 2pm maintenance visit to Friday morning?";
  assert.equal(evidenceExcerpt({
    id: "1",
    type: "support_conversation",
    occurredAt: new Date("2026-12-07T00:00:00.000Z"),
    title: body.slice(0, 80),
    body,
    attributes: {},
  }), body);
  assert.equal(evidenceExcerpt({
    id: "2",
    type: "support_conversation",
    occurredAt: new Date("2026-12-07T00:00:00.000Z"),
    title: "Quote follow-up.",
    body: "Still waiting.",
    attributes: {},
  }), "Quote follow-up. Still waiting.");
});
