import { and, asc, eq, gte, lte, sql } from "drizzle-orm";
import { occupiedRange, generateSlots, type AvailabilityWindow } from "@/lib/scheduling/slots";
import { ymdInZone } from "@/lib/scheduling/timezone";
import type { BookingInput, EventTypeInput } from "@/lib/scheduling/validation";
import type { AppDatabase } from "@/server/db/client";
import {
  schedulingAvailability,
  schedulingBookings,
  schedulingEventTypes,
  schedulingQuestions,
} from "@/server/db/schema";
import { createId, randomToken, sha256 } from "@/server/ids";
import { googleBusyIntervals, createGoogleMeetEvent, deleteGoogleEvent, updateGoogleEvent } from "./google";
import { sendBookingEmails } from "./mail";

export class SchedulingError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function listActiveEventTypes(db: AppDatabase) {
  return db
    .select()
    .from(schedulingEventTypes)
    .where(eq(schedulingEventTypes.active, true))
    .orderBy(asc(schedulingEventTypes.title));
}

export async function listAllEventTypes(db: AppDatabase) {
  return db.select().from(schedulingEventTypes).orderBy(asc(schedulingEventTypes.title));
}

export async function getEventTypeBySlug(db: AppDatabase, slug: string) {
  const [event] = await db
    .select()
    .from(schedulingEventTypes)
    .where(eq(schedulingEventTypes.slug, slug))
    .limit(1);
  return event ?? null;
}

export async function getEventTypeById(db: AppDatabase, id: string) {
  const [event] = await db
    .select()
    .from(schedulingEventTypes)
    .where(eq(schedulingEventTypes.id, id))
    .limit(1);
  return event ?? null;
}

export async function loadEventBundle(db: AppDatabase, eventTypeId: string) {
  const event = await getEventTypeById(db, eventTypeId);
  if (!event) return null;
  const windows = await db
    .select()
    .from(schedulingAvailability)
    .where(eq(schedulingAvailability.eventTypeId, eventTypeId));
  const questions = await db
    .select()
    .from(schedulingQuestions)
    .where(eq(schedulingQuestions.eventTypeId, eventTypeId))
    .orderBy(asc(schedulingQuestions.sortOrder));
  return { event, windows, questions };
}

export async function loadEventBundleBySlug(db: AppDatabase, slug: string) {
  const event = await getEventTypeBySlug(db, slug);
  if (!event) return null;
  return loadEventBundle(db, event.id);
}

export async function listSlotsForEvent(
  db: AppDatabase,
  slug: string,
  now = new Date(),
) {
  const bundle = await loadEventBundleBySlug(db, slug);
  if (!bundle || !bundle.event.active) throw new SchedulingError("That event type is not available.", 404);
  const busy = await hostBusyIntervals(db, now, bundle.event.bookingWindowDays);
  const bookings = await confirmedBookingsForDayCount(db, bundle.event.id, bundle.event.timezone);
  return generateSlots({
    event: slotEvent(bundle.event),
    windows: bundle.windows.map(toWindow),
    busy,
    bookings,
    now,
  });
}

export async function createBooking(db: AppDatabase, slug: string, input: BookingInput, now = new Date()) {
  const bundle = await loadEventBundleBySlug(db, slug);
  if (!bundle || !bundle.event.active) throw new SchedulingError("That event type is not available.", 404);
  validateAnswers(bundle, input);
  if (bundle.event.collectCompany && bundle.event.companyRequired && input.company.trim().length < 2) {
    throw new SchedulingError("Enter your company.");
  }

  const start = new Date(input.start);
  const range = occupiedRange(
    start,
    bundle.event.durationMinutes,
    bundle.event.bufferBeforeMinutes,
    bundle.event.bufferAfterMinutes,
  );

  const cancelToken = randomToken();
  const rescheduleToken = randomToken();
  const bookingId = createId();

  const created = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('scheduling_host'))`);
    const open = await slotStillOpen(tx as unknown as AppDatabase, bundle, start, now);
    if (!open) throw new SchedulingError("That time is no longer available.", 409);

    let locationValue = resolveLocation(bundle.event);
    let googleEventId: string | null = null;
    if (bundle.event.locationType === "google_meet") {
      const google = await createGoogleMeetEvent({
        title: `${bundle.event.title} with ${input.name}`,
        description: bookingDescription(input),
        start: range.start,
        end: range.end,
        attendeeEmail: input.email,
        attendeeName: input.name,
        timeZone: bundle.event.timezone,
      });
      if (google) {
        googleEventId = google.eventId;
        if (google.meetLink) locationValue = google.meetLink;
      }
    }

    try {
      await tx.insert(schedulingBookings).values({
        id: bookingId,
        eventTypeId: bundle.event.id,
        startsAt: range.start,
        endsAt: range.end,
        occupiedStart: range.occupiedStart,
        occupiedEnd: range.occupiedEnd,
        inviteeName: input.name,
        inviteeEmail: input.email.toLowerCase(),
        inviteeCompany: bundle.event.collectCompany ? input.company : "",
        inviteeNotes: bundle.event.collectNotes ? input.notes : "",
        inviteeTimezone: input.timezone,
        answers: input.answers,
        status: "confirmed",
        locationType: bundle.event.locationType,
        locationValue,
        googleEventId,
        cancelTokenHash: sha256(cancelToken),
        rescheduleTokenHash: sha256(rescheduleToken),
      });
    } catch (error) {
      if (googleEventId) await deleteGoogleEvent(googleEventId);
      if (isOverlapError(error)) throw new SchedulingError("That time is no longer available.", 409);
      throw error;
    }

    return { locationValue, googleEventId };
  });

  const mail = await sendBookingEmails({
    bookingId,
    title: bundle.event.title,
    start: range.start,
    end: range.end,
    inviteeName: input.name,
    inviteeEmail: input.email,
    inviteeTimezone: input.timezone,
    hostTimezone: bundle.event.timezone,
    location: created.locationValue,
    company: input.company,
    notes: input.notes,
    cancelToken,
    rescheduleToken,
    kind: "confirmed",
  });

  return {
    id: bookingId,
    start: range.start.toISOString(),
    end: range.end.toISOString(),
    location: created.locationValue,
    emailConfigured: mail.configured,
    inviteeEmailId: mail.invitee?.id ?? null,
    hostEmailId: mail.host?.id ?? null,
    cancelPath: `/book/cancel/${cancelToken}`,
    reschedulePath: `/book/reschedule/${rescheduleToken}`,
  };
}

export async function findBookingByToken(db: AppDatabase, token: string, kind: "cancel" | "reschedule") {
  const hash = sha256(token);
  const column = kind === "cancel" ? schedulingBookings.cancelTokenHash : schedulingBookings.rescheduleTokenHash;
  const [booking] = await db.select().from(schedulingBookings).where(eq(column, hash)).limit(1);
  if (!booking) return null;
  const event = await getEventTypeById(db, booking.eventTypeId);
  if (!event) return null;
  return { booking, event };
}

export async function cancelBooking(db: AppDatabase, token: string) {
  const found = await findBookingByToken(db, token, "cancel");
  if (!found) throw new SchedulingError("That cancel link is not valid.", 404);
  if (found.booking.status === "cancelled") {
    return { alreadyCancelled: true, title: found.event.title };
  }
  await db
    .update(schedulingBookings)
    .set({ status: "cancelled", cancelledAt: new Date(), updatedAt: new Date() })
    .where(eq(schedulingBookings.id, found.booking.id));
  if (found.booking.googleEventId) await deleteGoogleEvent(found.booking.googleEventId);
  await sendBookingEmails({
    bookingId: found.booking.id,
    title: found.event.title,
    start: found.booking.startsAt,
    end: found.booking.endsAt,
    inviteeName: found.booking.inviteeName,
    inviteeEmail: found.booking.inviteeEmail,
    inviteeTimezone: found.booking.inviteeTimezone,
    hostTimezone: found.event.timezone,
    location: found.booking.locationValue,
    company: found.booking.inviteeCompany,
    notes: found.booking.inviteeNotes,
    cancelToken: token,
    rescheduleToken: "",
    kind: "cancelled",
  });
  return { alreadyCancelled: false, title: found.event.title };
}

export async function rescheduleBooking(db: AppDatabase, token: string, startIso: string, timezone: string, now = new Date()) {
  const found = await findBookingByToken(db, token, "reschedule");
  if (!found) throw new SchedulingError("That reschedule link is not valid.", 404);
  if (found.booking.status !== "confirmed") throw new SchedulingError("That booking is no longer active.", 409);
  const bundle = await loadEventBundle(db, found.event.id);
  if (!bundle) throw new SchedulingError("That event type is not available.", 404);
  const start = new Date(startIso);
  const range = occupiedRange(
    start,
    bundle.event.durationMinutes,
    bundle.event.bufferBeforeMinutes,
    bundle.event.bufferAfterMinutes,
  );

  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('scheduling_host'))`);
    const open = await slotStillOpen(tx as unknown as AppDatabase, bundle, start, now, found.booking.id);
    if (!open) throw new SchedulingError("That time is no longer available.", 409);
    try {
      await tx
        .update(schedulingBookings)
        .set({
          startsAt: range.start,
          endsAt: range.end,
          occupiedStart: range.occupiedStart,
          occupiedEnd: range.occupiedEnd,
          inviteeTimezone: timezone || found.booking.inviteeTimezone,
          updatedAt: new Date(),
        })
        .where(eq(schedulingBookings.id, found.booking.id));
    } catch (error) {
      if (isOverlapError(error)) throw new SchedulingError("That time is no longer available.", 409);
      throw error;
    }
  });

  if (found.booking.googleEventId) {
    await updateGoogleEvent({
      eventId: found.booking.googleEventId,
      start: range.start,
      end: range.end,
      timeZone: bundle.event.timezone,
    });
  }

  await sendBookingEmails({
    bookingId: found.booking.id,
    title: found.event.title,
    start: range.start,
    end: range.end,
    inviteeName: found.booking.inviteeName,
    inviteeEmail: found.booking.inviteeEmail,
    inviteeTimezone: timezone || found.booking.inviteeTimezone,
    hostTimezone: found.event.timezone,
    location: found.booking.locationValue,
    company: found.booking.inviteeCompany,
    notes: found.booking.inviteeNotes,
    cancelToken: "",
    rescheduleToken: token,
    kind: "rescheduled",
  });

  return {
    start: range.start.toISOString(),
    end: range.end.toISOString(),
    location: found.booking.locationValue,
  };
}

export async function saveEventType(db: AppDatabase, input: EventTypeInput, id?: string) {
  const eventId = id ?? createId();
  const existingSlug = await getEventTypeBySlug(db, input.slug);
  if (existingSlug && existingSlug.id !== eventId) {
    throw new SchedulingError("That URL slug is already used.", 409);
  }
  const now = new Date();
  await db.transaction(async (tx) => {
    if (id) {
      const current = await getEventTypeById(tx as unknown as AppDatabase, id);
      if (!current) throw new SchedulingError("That event type was not found.", 404);
      await tx
        .update(schedulingEventTypes)
        .set({
          title: input.title,
          slug: input.slug,
          description: input.description,
          durationMinutes: input.durationMinutes,
          locationType: input.locationType,
          locationValue: input.locationValue,
          timezone: input.timezone,
          bufferBeforeMinutes: input.bufferBeforeMinutes,
          bufferAfterMinutes: input.bufferAfterMinutes,
          minNoticeMinutes: input.minNoticeMinutes,
          bookingWindowDays: input.bookingWindowDays,
          maxBookingsPerDay: input.maxBookingsPerDay,
          collectCompany: input.collectCompany,
          companyRequired: input.companyRequired,
          collectNotes: input.collectNotes,
          active: input.active,
          updatedAt: now,
        })
        .where(eq(schedulingEventTypes.id, id));
      await tx.delete(schedulingAvailability).where(eq(schedulingAvailability.eventTypeId, id));
      await tx.delete(schedulingQuestions).where(eq(schedulingQuestions.eventTypeId, id));
    } else {
      await tx.insert(schedulingEventTypes).values({
        id: eventId,
        title: input.title,
        slug: input.slug,
        description: input.description,
        durationMinutes: input.durationMinutes,
        locationType: input.locationType,
        locationValue: input.locationValue,
        timezone: input.timezone,
        bufferBeforeMinutes: input.bufferBeforeMinutes,
        bufferAfterMinutes: input.bufferAfterMinutes,
        minNoticeMinutes: input.minNoticeMinutes,
        bookingWindowDays: input.bookingWindowDays,
        maxBookingsPerDay: input.maxBookingsPerDay,
        collectCompany: input.collectCompany,
        companyRequired: input.companyRequired,
        collectNotes: input.collectNotes,
        active: input.active,
      });
    }
    if (input.availability.length) {
      await tx.insert(schedulingAvailability).values(
        input.availability.map((window) => ({
          id: createId(),
          eventTypeId: eventId,
          weekday: window.weekday,
          startTime: window.startTime,
          endTime: window.endTime,
        })),
      );
    }
    if (input.questions.length) {
      await tx.insert(schedulingQuestions).values(
        input.questions.map((question, index) => ({
          id: createId(),
          eventTypeId: eventId,
          label: question.label,
          required: question.required,
          sortOrder: index,
        })),
      );
    }
  });
  return loadEventBundle(db, eventId);
}

export async function listRecentBookings(db: AppDatabase) {
  return db
    .select({
      id: schedulingBookings.id,
      startsAt: schedulingBookings.startsAt,
      endsAt: schedulingBookings.endsAt,
      status: schedulingBookings.status,
      inviteeName: schedulingBookings.inviteeName,
      inviteeEmail: schedulingBookings.inviteeEmail,
      title: schedulingEventTypes.title,
      slug: schedulingEventTypes.slug,
    })
    .from(schedulingBookings)
    .innerJoin(schedulingEventTypes, eq(schedulingEventTypes.id, schedulingBookings.eventTypeId))
    .orderBy(asc(schedulingBookings.startsAt));
}

async function hostBusyIntervals(db: AppDatabase, now: Date, windowDays: number) {
  const horizon = new Date(now.getTime() + (windowDays + 1) * 24 * 60 * 60_000);
  const rows = await db
    .select({
      start: schedulingBookings.occupiedStart,
      end: schedulingBookings.occupiedEnd,
    })
    .from(schedulingBookings)
    .where(
      and(
        eq(schedulingBookings.status, "confirmed"),
        lte(schedulingBookings.occupiedStart, horizon),
        gte(schedulingBookings.occupiedEnd, now),
      ),
    );
  let google: { start: Date; end: Date }[] = [];
  try {
    google = await googleBusyIntervals(now, horizon);
  } catch (error) {
    console.error("Google Calendar free/busy skipped", error);
  }
  return [...rows, ...google];
}

async function confirmedBookingsForDayCount(db: AppDatabase, eventTypeId: string, timezone: string) {
  const rows = await db
    .select({ startsAt: schedulingBookings.startsAt })
    .from(schedulingBookings)
    .where(and(eq(schedulingBookings.eventTypeId, eventTypeId), eq(schedulingBookings.status, "confirmed")));
  return rows.map((row) => ({ start: row.startsAt, eventDay: ymdInZone(row.startsAt, timezone) }));
}

async function slotStillOpen(
  db: AppDatabase,
  bundle: NonNullable<Awaited<ReturnType<typeof loadEventBundle>>>,
  start: Date,
  now: Date,
  ignoreBookingId?: string,
) {
  const busy = await hostBusyIntervals(db, now, bundle.event.bookingWindowDays);
  const bookings = await confirmedBookingsForDayCount(db, bundle.event.id, bundle.event.timezone);
  const current = ignoreBookingId
    ? (
        await db
          .select()
          .from(schedulingBookings)
          .where(eq(schedulingBookings.id, ignoreBookingId))
          .limit(1)
      )[0]
    : null;
  const busyRanges = current
    ? busy.filter(
        (interval) =>
          !(
            interval.start.getTime() === current.occupiedStart.getTime() &&
            interval.end.getTime() === current.occupiedEnd.getTime()
          ),
      )
    : busy;
  const dayBookings = current
    ? bookings.filter((item) => item.start.getTime() !== current.startsAt.getTime())
    : bookings;
  return generateSlots({
    event: slotEvent(bundle.event),
    windows: bundle.windows.map(toWindow),
    busy: busyRanges,
    bookings: dayBookings,
    now,
  }).some((slot) => slot.start.getTime() === start.getTime());
}

function slotEvent(event: typeof schedulingEventTypes.$inferSelect) {
  return {
    durationMinutes: event.durationMinutes,
    bufferBeforeMinutes: event.bufferBeforeMinutes,
    bufferAfterMinutes: event.bufferAfterMinutes,
    minNoticeMinutes: event.minNoticeMinutes,
    bookingWindowDays: event.bookingWindowDays,
    maxBookingsPerDay: event.maxBookingsPerDay,
    timezone: event.timezone,
  };
}

function toWindow(row: typeof schedulingAvailability.$inferSelect): AvailabilityWindow {
  return { weekday: row.weekday, startTime: row.startTime, endTime: row.endTime };
}

function resolveLocation(event: typeof schedulingEventTypes.$inferSelect) {
  if (event.locationType === "google_meet") {
    return event.locationValue || "Google Meet (link will follow from Avasara Lab)";
  }
  if (event.locationType === "phone") {
    return event.locationValue || "Phone call";
  }
  return event.locationValue;
}

function validateAnswers(
  bundle: NonNullable<Awaited<ReturnType<typeof loadEventBundle>>>,
  input: BookingInput,
) {
  for (const question of bundle.questions) {
    const answer = input.answers[question.id]?.trim() ?? "";
    if (question.required && !answer) {
      throw new SchedulingError(`Answer required: ${question.label}`);
    }
  }
}

function bookingDescription(input: BookingInput) {
  return [`Invitee: ${input.name} <${input.email}>`, input.company ? `Company: ${input.company}` : "", input.notes ? `Notes: ${input.notes}` : ""]
    .filter(Boolean)
    .join("\n");
}

function isOverlapError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("scheduling_bookings_no_overlap") || message.includes("exclusion");
}
