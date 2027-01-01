import assert from "node:assert/strict";
import test from "node:test";
import {
  isSchedulingAdmin,
  readGoogleCalendarConfig,
  schedulingAdminEmails,
  schedulingNotifyEmail,
} from "./config";

test("admin allowlist defaults to the owner address", () => {
  assert.deepEqual(schedulingAdminEmails({}), ["theraqeshsuthar@gmail.com"]);
  assert.equal(isSchedulingAdmin("TheraqeshSuthar@gmail.com", {}), true);
  assert.equal(isSchedulingAdmin("someone@example.com", {}), false);
});

test("admin allowlist reads a comma-separated env var", () => {
  const env = { SCHEDULING_ADMIN_EMAILS: "ops@avasaralab.com, founder@avasaralab.com" };
  assert.equal(isSchedulingAdmin("ops@avasaralab.com", env), true);
  assert.equal(isSchedulingAdmin("theraqeshsuthar@gmail.com", env), false);
});

test("notify email defaults to hr@", () => {
  assert.equal(schedulingNotifyEmail({}), "hr@avasaralab.com");
  assert.equal(schedulingNotifyEmail({ SCHEDULING_NOTIFY_EMAIL: "host@avasaralab.com" }), "host@avasaralab.com");
});

test("Google Calendar stays optional until all three credentials exist", () => {
  assert.equal(readGoogleCalendarConfig({}), null);
  assert.equal(
    readGoogleCalendarConfig({
      GOOGLE_CALENDAR_CLIENT_ID: "id",
      GOOGLE_CALENDAR_CLIENT_SECRET: "secret",
    }),
    null,
  );
  assert.deepEqual(
    readGoogleCalendarConfig({
      GOOGLE_CALENDAR_CLIENT_ID: "id",
      GOOGLE_CALENDAR_CLIENT_SECRET: "secret",
      GOOGLE_CALENDAR_REFRESH_TOKEN: "refresh",
    }),
    {
      clientId: "id",
      clientSecret: "secret",
      refreshToken: "refresh",
      calendarId: "primary",
    },
  );
});
