import assert from "node:assert/strict";
import test from "node:test";
import { adobe } from "./adobe";
import { orderdesk } from "./orderdesk";

test("primary marketing titles and descriptions stay within the requested lengths", () => {
  const pages = [
    {
      title: "Avasara Lab | AI Automation for Distributors & Adobe Cloud",
      description:
        "Avasara Lab builds AI order-to-ERP automation for wholesale distributors (OrderDesk) and delivers independent Adobe AEP, AJO, and CJA consulting.",
    },
    { title: orderdesk.title, description: orderdesk.description },
    { title: adobe.title, description: adobe.description },
  ];
  for (const page of pages) {
    assert.ok(page.title.length <= 61, page.title);
    assert.ok(page.description.length >= 140 && page.description.length <= 155, page.description);
  }
  assert.match(adobe.description, /Not an Adobe partner/);
  assert.equal(/certified partner|Adobe Solution Partner/i.test(adobe.description), false);
});
