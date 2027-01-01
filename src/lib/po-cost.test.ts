import assert from "node:assert/strict";
import test from "node:test";
import { calculatePoCost, poCostDefaults, poCostSummary } from "./po-cost";

test("default PO inputs produce the expected monthly and annual costs", () => {
  const result = calculatePoCost(poCostDefaults);
  assert.equal(result.hoursPerMonth, 80);
  assert.equal(result.monthlyKeyingCost, 2400);
  assert.equal(result.annualKeyingCost, 28800);
  assert.equal(result.monthlyErrorCost, 1170);
  assert.equal(result.annualErrorCost, 14040);
  assert.equal(result.totalAnnualCost, 42840);
  assert.equal(result.monthlyTotalCost, 3570);
  assert.ok(result.pilotPaybackMonths && result.pilotPaybackMonths < 1);
  assert.match(poCostSummary(poCostDefaults, result), /Total annual cost: \$42,840/);
});

test("zero volume does not invent a payback period", () => {
  const result = calculatePoCost({ ...poCostDefaults, posPerMonth: 0 });
  assert.equal(result.totalAnnualCost, 0);
  assert.equal(result.pilotPaybackMonths, null);
});
