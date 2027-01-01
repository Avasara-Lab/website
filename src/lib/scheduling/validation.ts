import { extractEmailAddress } from "@/lib/enquiry";
import { isValidTimeZone, parseHm } from "./timezone";

export const LOCATION_TYPES = ["google_meet", "phone", "custom_url"] as const;
export type LocationType = (typeof LOCATION_TYPES)[number];

export type AvailabilityInput = {
  weekday: number;
  startTime: string;
  endTime: string;
};

export type QuestionInput = {
  label: string;
  required: boolean;
};

export type EventTypeInput = {
  title: string;
  slug: string;
  description: string;
  durationMinutes: number;
  locationType: LocationType;
  locationValue: string;
  timezone: string;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  minNoticeMinutes: number;
  bookingWindowDays: number;
  maxBookingsPerDay: number | null;
  collectCompany: boolean;
  companyRequired: boolean;
  collectNotes: boolean;
  active: boolean;
  availability: AvailabilityInput[];
  questions: QuestionInput[];
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseEventTypeInput(input: unknown):
  | { ok: true; value: EventTypeInput }
  | { ok: false; error: string } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Send the event type as JSON." };
  }
  const record = input as Record<string, unknown>;
  const title = text(record.title, 120);
  const slug = text(record.slug, 80).toLowerCase();
  const description = text(record.description, 2000);
  const durationMinutes = integer(record.durationMinutes);
  const locationType = LOCATION_TYPES.find((item) => item === record.locationType);
  const locationValue = text(record.locationValue, 500);
  const timezone = text(record.timezone, 80) || "Asia/Kolkata";
  const bufferBeforeMinutes = integer(record.bufferBeforeMinutes) ?? 0;
  const bufferAfterMinutes = integer(record.bufferAfterMinutes) ?? 0;
  const minNoticeMinutes = integer(record.minNoticeMinutes) ?? 0;
  const bookingWindowDays = integer(record.bookingWindowDays) ?? 30;
  const maxRaw = record.maxBookingsPerDay;
  const maxBookingsPerDay =
    maxRaw === null || maxRaw === "" || maxRaw === undefined ? null : integer(maxRaw);
  const collectCompany = Boolean(record.collectCompany);
  const companyRequired = Boolean(record.companyRequired);
  const collectNotes = Boolean(record.collectNotes);
  const active = record.active === undefined ? true : Boolean(record.active);

  if (title.length < 2) return { ok: false, error: "Enter a title." };
  if (!SLUG.test(slug)) return { ok: false, error: "Use a lowercase URL slug with letters, numbers, and hyphens." };
  if (!durationMinutes || durationMinutes < 5 || durationMinutes > 480) {
    return { ok: false, error: "Duration must be between 5 and 480 minutes." };
  }
  if (!locationType) return { ok: false, error: "Choose a location type." };
  if (locationType === "custom_url" && !isHttpUrl(locationValue)) {
    return { ok: false, error: "Enter a custom meeting URL." };
  }
  if (!isValidTimeZone(timezone)) return { ok: false, error: "Choose a valid timezone." };
  if (bufferBeforeMinutes < 0 || bufferAfterMinutes < 0 || bufferBeforeMinutes > 240 || bufferAfterMinutes > 240) {
    return { ok: false, error: "Buffers must be between 0 and 240 minutes." };
  }
  if (minNoticeMinutes < 0 || minNoticeMinutes > 10080) {
    return { ok: false, error: "Minimum notice must be between 0 and 10080 minutes." };
  }
  if (bookingWindowDays < 1 || bookingWindowDays > 90) {
    return { ok: false, error: "Booking window must be between 1 and 90 days." };
  }
  if (maxBookingsPerDay != null && (maxBookingsPerDay < 1 || maxBookingsPerDay > 100)) {
    return { ok: false, error: "Max bookings per day must be between 1 and 100, or left empty." };
  }

  const availability = parseAvailability(record.availability);
  if (!availability.ok) return availability;
  const questions = parseQuestions(record.questions);
  if (!questions.ok) return questions;

  return {
    ok: true,
    value: {
      title,
      slug,
      description,
      durationMinutes,
      locationType,
      locationValue,
      timezone,
      bufferBeforeMinutes,
      bufferAfterMinutes,
      minNoticeMinutes,
      bookingWindowDays,
      maxBookingsPerDay,
      collectCompany,
      companyRequired: collectCompany && companyRequired,
      collectNotes,
      active,
      availability: availability.value,
      questions: questions.value,
    },
  };
}

export type BookingInput = {
  start: string;
  name: string;
  email: string;
  company: string;
  notes: string;
  timezone: string;
  answers: Record<string, string>;
  honeypot: boolean;
};

export function parseBookingInput(input: unknown):
  | { ok: true; value: BookingInput }
  | { ok: false; error: string; honeypot?: boolean } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, error: "Send the booking as JSON." };
  }
  const record = input as Record<string, unknown>;
  if (typeof record.company_website === "string" && record.company_website.trim()) {
    return { ok: false, error: "Rejected.", honeypot: true };
  }
  const name = text(record.name, 100);
  const email = extractEmailAddress(text(record.email, 254));
  const start = text(record.start, 40);
  const timezone = text(record.timezone, 80);
  if (name.length < 2) return { ok: false, error: "Enter your name." };
  if (!email) return { ok: false, error: "Enter a valid email." };
  if (!start || Number.isNaN(Date.parse(start))) return { ok: false, error: "Choose a time." };
  if (timezone && !isValidTimeZone(timezone)) return { ok: false, error: "Choose a valid timezone." };
  const answers: Record<string, string> = {};
  if (record.answers && typeof record.answers === "object" && !Array.isArray(record.answers)) {
    for (const [key, value] of Object.entries(record.answers as Record<string, unknown>)) {
      if (typeof value === "string") answers[key] = value.trim().slice(0, 1000);
    }
  }
  return {
    ok: true,
    value: {
      start: new Date(start).toISOString(),
      name,
      email,
      company: text(record.company, 160),
      notes: text(record.notes, 2000),
      timezone: timezone || "UTC",
      answers,
      honeypot: false,
    },
  };
}

function parseAvailability(input: unknown):
  | { ok: true; value: AvailabilityInput[] }
  | { ok: false; error: string } {
  if (!Array.isArray(input) || input.length === 0) {
    return { ok: false, error: "Add at least one weekly availability window." };
  }
  const value: AvailabilityInput[] = [];
  for (const item of input) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, error: "Each availability window needs a weekday and times." };
    }
    const record = item as Record<string, unknown>;
    const weekday = integer(record.weekday);
    const startTime = text(record.startTime, 5);
    const endTime = text(record.endTime, 5);
    if (weekday == null || weekday < 0 || weekday > 6) {
      return { ok: false, error: "Weekdays must be 0 (Sunday) through 6 (Saturday)." };
    }
    if (parseHm(startTime) == null || parseHm(endTime) == null) {
      return { ok: false, error: "Availability times must use HH:MM." };
    }
    value.push({ weekday, startTime, endTime });
  }
  return { ok: true, value };
}

function parseQuestions(input: unknown):
  | { ok: true; value: QuestionInput[] }
  | { ok: false; error: string } {
  if (input == null) return { ok: true, value: [] };
  if (!Array.isArray(input)) return { ok: false, error: "Custom questions must be a list." };
  if (input.length > 12) return { ok: false, error: "Use at most 12 custom questions." };
  const value: QuestionInput[] = [];
  for (const item of input) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, error: "Each question needs a label." };
    }
    const record = item as Record<string, unknown>;
    const label = text(record.label, 160);
    if (label.length < 2) return { ok: false, error: "Each question needs a label." };
    value.push({ label, required: Boolean(record.required) });
  }
  return { ok: true, value };
}

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function integer(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
