import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_AS_OF, buildSyntheticRecords } from "@/server/demo/synthetic-company";
import type { MemoryEventInput } from "@/server/domain";
import { buildOpportunities, scoreOpportunity } from "@/server/modules/opportunities/generate";
import { detectSignals } from "@/server/modules/signals/detect";

test("opportunities cite only detected signals and publish the priority method", () => {
  const events: MemoryEventInput[] = buildSyntheticRecords().map((record, index) => ({
    id: record.externalId || String(index),
    type: record.type,
    occurredAt: new Date(record.occurredAt),
    title: record.title,
    body: record.body,
    attributes: record.attributes,
  }));
  const signals = detectSignals(events, DEMO_AS_OF);
  const opportunities = buildOpportunities(signals);
  const support = opportunities.filter((item) => item.sourceKey.startsWith("repeated_support_question:"));
  assert.equal(support.length, 4);
  assert.equal(support.every((item) => item.executable), true);
  assert.equal(support.every((item) => item.signalFingerprints.length === 1), true);
  assert.equal(new Set(support.map((item) => item.title)).size, 4);
  assert.match(support[0]?.impactSummary ?? "", /assumption/i);
  assert.match(support[0]?.priorityMethod ?? "", /severity weight/);
  const sales = opportunities.find((item) => item.sourceKey === "sales_followup");
  assert.equal(sales?.executable, false);
  const scored = scoreOpportunity({ frequency: 10, severity: "low", confidence: 0.5, complexity: "high" });
  assert.equal(scored.priority, "low");
});
