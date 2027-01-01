import assert from "node:assert/strict";
import test from "node:test";
import { defaultGaMeasurementId, gaMeasurementId } from "./ga";

test("GA measurement ID defaults to the public property and accepts an override", () => {
  assert.equal(defaultGaMeasurementId, "G-49W2DXTPV6");
  assert.equal(gaMeasurementId(undefined), "G-49W2DXTPV6");
  assert.equal(gaMeasurementId(""), "G-49W2DXTPV6");
  assert.equal(gaMeasurementId("  "), "G-49W2DXTPV6");
  assert.equal(gaMeasurementId("G-OVERRIDE1"), "G-OVERRIDE1");
});
