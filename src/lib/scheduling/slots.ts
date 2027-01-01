import {
  addCalendarDays,
  parseHm,
  weekdayOfYmd,
  ymdInZone,
  zonedLocalToUtc,
} from "./timezone";

export type BusyInterval = {
  start: Date;
  end: Date;
};

export type AvailabilityWindow = {
  weekday: number;
  startTime: string;
  endTime: string;
};

export type SlotEvent = {
  durationMinutes: number;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  minNoticeMinutes: number;
  bookingWindowDays: number;
  maxBookingsPerDay: number | null;
  timezone: string;
};

export type GeneratedSlot = {
  start: Date;
  end: Date;
  occupiedStart: Date;
  occupiedEnd: Date;
};

export function occupiedRange(
  start: Date,
  durationMinutes: number,
  bufferBeforeMinutes: number,
  bufferAfterMinutes: number,
) {
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return {
    start,
    end,
    occupiedStart: new Date(start.getTime() - bufferBeforeMinutes * 60_000),
    occupiedEnd: new Date(end.getTime() + bufferAfterMinutes * 60_000),
  };
}

export function rangesOverlap(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && bStart < aEnd;
}

export function generateSlots(input: {
  event: SlotEvent;
  windows: AvailabilityWindow[];
  busy: BusyInterval[];
  bookings: { start: Date; eventDay: string }[];
  now: Date;
}): GeneratedSlot[] {
  const { event, windows, busy, bookings, now } = input;
  if (event.durationMinutes < 5) return [];
  const earliest = new Date(now.getTime() + event.minNoticeMinutes * 60_000);
  const latest = new Date(now.getTime() + event.bookingWindowDays * 24 * 60 * 60_000);
  const today = ymdInZone(now, event.timezone);
  const lastDay = ymdInZone(latest, event.timezone);
  const counts = new Map<string, number>();
  for (const booking of bookings) {
    counts.set(booking.eventDay, (counts.get(booking.eventDay) ?? 0) + 1);
  }

  const slots: GeneratedSlot[] = [];
  for (let ymd = today; ymd <= lastDay; ymd = addCalendarDays(ymd, 1)) {
    const weekday = weekdayOfYmd(ymd);
    const dayWindows = windows.filter((window) => window.weekday === weekday);
    if (!dayWindows.length) continue;
    if (event.maxBookingsPerDay != null && (counts.get(ymd) ?? 0) >= event.maxBookingsPerDay) {
      continue;
    }

    for (const window of dayWindows) {
      const startMinute = parseHm(window.startTime);
      const endMinuteRaw = parseHm(window.endTime);
      if (startMinute == null || endMinuteRaw == null) continue;
      const overnight = endMinuteRaw <= startMinute;
      const endMinute = overnight ? endMinuteRaw + 1440 : endMinuteRaw;
      for (
        let cursor = startMinute;
        cursor + event.durationMinutes <= endMinute;
        cursor += event.durationMinutes
      ) {
        const start = zonedLocalToUtc(ymd, cursor, event.timezone);
        if (!start) continue;
        const range = occupiedRange(
          start,
          event.durationMinutes,
          event.bufferBeforeMinutes,
          event.bufferAfterMinutes,
        );
        if (range.start < earliest) continue;
        if (range.start > latest) continue;
        const blocked = busy.some((interval) =>
          rangesOverlap(range.occupiedStart, range.occupiedEnd, interval.start, interval.end),
        );
        if (blocked) continue;
        slots.push(range);
      }
    }
  }

  slots.sort((a, b) => a.start.getTime() - b.start.getTime());
  return dedupeSlots(slots);
}

function dedupeSlots(slots: GeneratedSlot[]) {
  const seen = new Set<number>();
  const unique: GeneratedSlot[] = [];
  for (const slot of slots) {
    const key = slot.start.getTime();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(slot);
  }
  return unique;
}

export function slotIsOpen(
  start: Date,
  event: SlotEvent,
  windows: AvailabilityWindow[],
  busy: BusyInterval[],
  bookings: { start: Date; eventDay: string }[],
  now: Date,
) {
  return generateSlots({ event, windows, busy, bookings, now }).some(
    (slot) => slot.start.getTime() === start.getTime(),
  );
}
