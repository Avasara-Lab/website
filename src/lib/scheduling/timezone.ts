const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
};

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string) {
  const cached = formatterCache.get(timeZone);
  if (cached) return cached;
  const created = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  formatterCache.set(timeZone, created);
  return created;
}

export function isValidTimeZone(timeZone: string) {
  if (!timeZone || timeZone.length > 80) return false;
  try {
    formatter(timeZone);
    return true;
  } catch {
    return false;
  }
}

export function zonedParts(instant: Date, timeZone: string): ZonedParts {
  const parts = formatter(timeZone).formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const weekdayLabel = read("weekday");
  const weekday = WEEKDAYS.indexOf(weekdayLabel as (typeof WEEKDAYS)[number]);
  return {
    year: Number(read("year")),
    month: Number(read("month")),
    day: Number(read("day")),
    hour: Number(read("hour")),
    minute: Number(read("minute")),
    second: Number(read("second")),
    weekday: weekday < 0 ? 0 : weekday,
  };
}

export function ymdInZone(instant: Date, timeZone: string) {
  const parts = zonedParts(instant, timeZone);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function addCalendarDays(ymd: string, days: number) {
  const [year, month, day] = ymd.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`;
}

export function weekdayOfYmd(ymd: string) {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function parseHm(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatHm(totalMinutes: number) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  return `${pad(Math.floor(normalized / 60))}:${pad(normalized % 60)}`;
}

/**
 * Convert a civil local time in `timeZone` to a UTC instant.
 * Returns null when that local time does not exist (DST spring-forward gap).
 * When the local time is ambiguous (DST fall-back), the earlier instant is used.
 */
export function zonedLocalToUtc(
  ymd: string,
  minutesFromMidnight: number,
  timeZone: string,
): Date | null {
  const dayOffset = Math.floor(minutesFromMidnight / 1440);
  const minuteOfDay = ((minutesFromMidnight % 1440) + 1440) % 1440;
  const targetYmd = addCalendarDays(ymd, dayOffset);
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const [year, month, day] = targetYmd.split("-").map(Number);

  const wanted = `${targetYmd}T${pad(hour)}:${pad(minute)}`;
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const first = utcGuess - offsetMs(new Date(utcGuess), timeZone);
  const second = utcGuess - offsetMs(new Date(first), timeZone);
  const matches = [first, second].filter((candidate) => stampInZone(new Date(candidate), timeZone) === wanted);
  if (!matches.length) {
    for (let delta = -14 * 60; delta <= 14 * 60; delta += 15) {
      const candidate = utcGuess + delta * 60_000;
      if (stampInZone(new Date(candidate), timeZone) === wanted) matches.push(candidate);
    }
  }
  if (!matches.length) return null;
  return new Date(Math.min(...matches));
}

function offsetMs(instant: Date, timeZone: string) {
  const parts = zonedParts(instant, timeZone);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - instant.getTime();
}

function stampInZone(instant: Date, timeZone: string) {
  const parts = zonedParts(instant, timeZone);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`;
}

export function formatInZone(
  instant: Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, ...options }).format(instant);
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}
