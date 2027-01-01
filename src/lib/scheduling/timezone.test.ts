import assert from "node:assert/strict";
import test from "node:test";
import { isValidTimeZone, zonedLocalToUtc, zonedParts } from "./timezone";

test("Kolkata has a fixed offset from UTC", () => {
  const instant = zonedLocalToUtc("2027-01-04", 19 * 60, "Asia/Kolkata");
  assert.ok(instant);
  assert.equal(instant.toISOString(), "2027-01-04T13:30:00.000Z");
  const parts = zonedParts(instant, "Asia/Kolkata");
  assert.equal(parts.hour, 19);
  assert.equal(parts.minute, 0);
});

test("invalid zones are rejected", () => {
  assert.equal(isValidTimeZone("Asia/Kolkata"), true);
  assert.equal(isValidTimeZone("Not/AZone"), false);
});
