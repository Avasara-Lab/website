import assert from "node:assert/strict";
import test from "node:test";
import {
  createResendMailer,
  defaultEnquiryCcEmail,
  enquiryCcEmail,
  readMailConfig,
  readSenderConfig,
  resolveFromAddress,
  verifiedFromAddress,
} from "./mailer";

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

test("enquiry CC defaults to the founder inbox and can be overridden or disabled", () => {
  assert.equal(enquiryCcEmail({}), defaultEnquiryCcEmail);
  assert.equal(enquiryCcEmail({ ENQUIRY_CC_EMAIL: "copy@example.com" }), "copy@example.com");
  assert.equal(enquiryCcEmail({ ENQUIRY_CC_EMAIL: "" }), null);
  assert.equal(enquiryCcEmail({}, "theraqeshsuthar@gmail.com"), null);
});

test("contact mail keeps the inbox and copies the default CC", async () => {
  const previous = process.env.ENQUIRY_CC_EMAIL;
  delete process.env.ENQUIRY_CC_EMAIL;
  const sent: Array<{ to: string[]; cc?: string[]; subject: string }> = [];
  try {
    const mailer = createResendMailer(
      { apiKey: "re_test", to: "hr@avasaralab.com", from: "Avasara Lab <hello@avasaralab.com>" },
      {
        emails: {
          async send(payload) {
            sent.push({ to: payload.to, cc: payload.cc, subject: payload.subject });
            return { data: { id: "email_cc" }, error: null };
          },
        },
      },
    );
    await mailer.send(
      {
        name: "TEST",
        email: "tester@example.com",
        company: "Example",
        challenge: "Routing check",
        help: "other",
        helpLabel: "Other",
        budget: "",
        budgetLabel: "",
        source: "",
        sourceLabel: "",
      },
      "2027-01-01T00:00:00.000Z",
    );
  } finally {
    if (previous === undefined) delete process.env.ENQUIRY_CC_EMAIL;
    else process.env.ENQUIRY_CC_EMAIL = previous;
  }
  assert.deepEqual(sent[0]?.to, ["hr@avasaralab.com"]);
  assert.deepEqual(sent[0]?.cc, ["theraqeshsuthar@gmail.com"]);
  assert.match(sent[0]?.subject ?? "", /^\[Avasara enquiry\]/);
});
