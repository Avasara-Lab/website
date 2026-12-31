import assert from "node:assert/strict";
import test from "node:test";
import { readMailConfig, readSenderConfig, resolveFromAddress, verifiedFromAddress } from "./mailer";

test("from addresses on avasaralab.com are kept", () => {
  assert.equal(resolveFromAddress("Avasara Lab <hello@avasaralab.com>"), "Avasara Lab <hello@avasaralab.com>");
  assert.equal(resolveFromAddress("ops@AvasaraLab.com"), "ops@AvasaraLab.com");
});

test("from addresses off the verified domain fall back", () => {
  assert.equal(resolveFromAddress("Avasara Lab <onboarding@resend.dev>"), verifiedFromAddress);
  assert.equal(resolveFromAddress("Founder <person@gmail.com>"), verifiedFromAddress);
  assert.equal(resolveFromAddress(""), verifiedFromAddress);
  assert.equal(resolveFromAddress("not-an-email"), verifiedFromAddress);
});

test("mail config still requires the API key and inbox, but not a usable from address", () => {
  assert.equal(readMailConfig({ RESEND_API_KEY: "", CONTACT_TO_EMAIL: "leads@avasara.example" }), null);
  assert.equal(readMailConfig({ RESEND_API_KEY: "re_test", CONTACT_TO_EMAIL: "" }), null);
  assert.deepEqual(
    readMailConfig({
      RESEND_API_KEY: "re_test",
      CONTACT_TO_EMAIL: "leads@avasara.example",
      CONTACT_FROM_EMAIL: "Avasara Lab <onboarding@resend.dev>",
    }),
    {
      apiKey: "re_test",
      to: "leads@avasara.example",
      from: verifiedFromAddress,
    },
  );
  assert.equal(readSenderConfig({ RESEND_API_KEY: "" }), null);
});
