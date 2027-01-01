import assert from "node:assert/strict";
import test from "node:test";
import { generateSlots, occupiedRange, rangesOverlap } from "./slots";
import { ymdInZone, zonedLocalToUtc } from "./timezone";

const weekdayEvenings = [1, 2, 3, 4, 5].map((weekday) => ({
  weekday,
  startTime: "19:00",
  endTime: "01:00",
}));

const orderdesk = {
  durationMinutes: 15,
  bufferBeforeMinutes: 0,
  bufferAfterMinutes: 30,
  minNoticeMinutes: 240,
  bookingWindowDays: 30,
  maxBookingsPerDay: null as number | null,
  timezone: "Asia/Kolkata",
};

test("Asia/Kolkata evening window yields 15-minute slots across midnight", () => {
  const now = new Date("2027-01-04T06:00:00.000Z"); // Monday 11:30 IST
  const slots = generateSlots({
    event: orderdesk,
    windows: weekdayEvenings,
    busy: [],
    bookings: [],
    now,
  });
  const monday = slots.filter((slot) => ymdInZone(slot.start, "Asia/Kolkata") === "2027-01-04" || ymdInZone(slot.start, "Asia/Kolkata") === "2027-01-05");
  const first = monday[0];
  assert.ok(first);
  assert.equal(first.start.toISOString(), "2027-01-04T13:30:00.000Z"); // 19:00 IST
  const lastMondayWindow = slots.find((slot) => slot.start.toISOString() === "2027-01-04T19:15:00.000Z"); // 00:45 IST Tuesday
  assert.ok(lastMondayWindow);
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T19:30:00.000Z"),
    false,
  );
});

test("minimum notice hides slots that start too soon", () => {
  const now = new Date("2027-01-04T12:00:00.000Z"); // Monday 17:30 IST, 4h notice => 21:30 IST
  const slots = generateSlots({
    event: orderdesk,
    windows: weekdayEvenings,
    busy: [],
    bookings: [],
    now,
  });
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T13:30:00.000Z"),
    false,
  );
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T16:00:00.000Z"),
    true,
  );
});

test("buffers block neighboring slots after a booking", () => {
  const bookedStart = new Date("2027-01-04T13:30:00.000Z");
  const occupied = occupiedRange(bookedStart, 15, 0, 30);
  const now = new Date("2027-01-04T06:00:00.000Z");
  const slots = generateSlots({
    event: orderdesk,
    windows: weekdayEvenings,
    busy: [{ start: occupied.occupiedStart, end: occupied.occupiedEnd }],
    bookings: [{ start: bookedStart, eventDay: "2027-01-04" }],
    now,
  });
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T13:30:00.000Z"),
    false,
  );
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T13:45:00.000Z"),
    false,
  );
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T14:00:00.000Z"),
    false,
  );
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T14:15:00.000Z"),
    true,
  );
});

test("a conflict on another event type still blocks the host", () => {
  const otherStart = new Date("2027-01-04T14:00:00.000Z");
  const occupied = occupiedRange(otherStart, 30, 0, 0);
  const now = new Date("2027-01-04T06:00:00.000Z");
  const slots = generateSlots({
    event: orderdesk,
    windows: weekdayEvenings,
    busy: [{ start: occupied.occupiedStart, end: occupied.occupiedEnd }],
    bookings: [],
    now,
  });
  assert.equal(
    slots.some((slot) => rangesOverlap(slot.occupiedStart, slot.occupiedEnd, occupied.occupiedStart, occupied.occupiedEnd)),
    false,
  );
});

test("max bookings per day hides the rest of that local date", () => {
  const now = new Date("2027-01-04T06:00:00.000Z");
  const slots = generateSlots({
    event: { ...orderdesk, maxBookingsPerDay: 1 },
    windows: weekdayEvenings,
    busy: [],
    bookings: [{ start: new Date("2027-01-04T13:30:00.000Z"), eventDay: "2027-01-04" }],
    now,
  });
  assert.equal(
    slots.some((slot) => ymdInZone(slot.start, "Asia/Kolkata") === "2027-01-04"),
    false,
  );
});

test("America/New_York spring-forward skips the missing hour", () => {
  const event = {
    durationMinutes: 30,
    bufferBeforeMinutes: 0,
    bufferAfterMinutes: 0,
    minNoticeMinutes: 0,
    bookingWindowDays: 2,
    maxBookingsPerDay: null,
    timezone: "America/New_York",
  };
  const now = new Date("2026-03-08T04:00:00.000Z");
  const slots = generateSlots({
    event,
    windows: [{ weekday: 0, startTime: "01:00", endTime: "04:00" }],
    busy: [],
    bookings: [],
    now,
  });
  const starts = slots.map((slot) => slot.start.toISOString());
  assert.equal(starts.includes("2026-03-08T06:00:00.000Z"), true); // 01:00 EST
  assert.equal(starts.includes("2026-03-08T06:30:00.000Z"), true); // 01:30 EST
  assert.equal(zonedLocalToUtc("2026-03-08", 2 * 60, "America/New_York"), null);
  assert.equal(starts.includes("2026-03-08T07:00:00.000Z"), true); // 03:00 EDT
});

test("America/New_York fall-back keeps one instant for the repeated hour", () => {
  const first = zonedLocalToUtc("2026-11-01", 1 * 60 + 30, "America/New_York");
  assert.ok(first);
  assert.equal(first.toISOString(), "2026-11-01T05:30:00.000Z");
  const event = {
    durationMinutes: 30,
    bufferBeforeMinutes: 0,
    bufferAfterMinutes: 0,
    minNoticeMinutes: 0,
    bookingWindowDays: 2,
    maxBookingsPerDay: null,
    timezone: "America/New_York",
  };
  const slots = generateSlots({
    event,
    windows: [{ weekday: 0, startTime: "01:00", endTime: "03:00" }],
    busy: [],
    bookings: [],
    now: new Date("2026-11-01T03:00:00.000Z"),
  });
  const repeated = slots.filter((slot) => slot.start.toISOString() === "2026-11-01T05:30:00.000Z");
  assert.equal(repeated.length, 1);
});

test("Adobe intro weekday window yields 20-minute slots through 23:30 IST", () => {
  const now = new Date("2027-01-04T02:00:00.000Z"); // Monday 07:30 IST, so 13:00 clears 4h notice
  const slots = generateSlots({
    event: {
      durationMinutes: 20,
      bufferBeforeMinutes: 0,
      bufferAfterMinutes: 10,
      minNoticeMinutes: 240,
      bookingWindowDays: 30,
      maxBookingsPerDay: 5,
      timezone: "Asia/Kolkata",
    },
    windows: [1, 2, 3, 4, 5].map((weekday) => ({
      weekday,
      startTime: "13:00",
      endTime: "23:30",
    })),
    busy: [],
    bookings: [],
    now,
  });
  const monday = slots.filter((slot) => ymdInZone(slot.start, "Asia/Kolkata") === "2027-01-04");
  assert.equal(monday[0]?.start.toISOString(), "2027-01-04T07:30:00.000Z"); // 13:00 IST
  assert.equal(monday.at(-1)?.start.toISOString(), "2027-01-04T17:30:00.000Z"); // 23:00 IST, last 20-min start that ends by 23:30
  assert.equal(
    slots.some((slot) => slot.start.toISOString() === "2027-01-04T18:00:00.000Z"),
    false,
  );
});

test("visitor timezone conversion does not change the underlying UTC slot", () => {
  const start = zonedLocalToUtc("2027-01-04", 19 * 60, "Asia/Kolkata");
  assert.ok(start);
  assert.equal(start.toISOString(), "2027-01-04T13:30:00.000Z");
  assert.equal(ymdInZone(start, "America/New_York"), "2027-01-04");
});
