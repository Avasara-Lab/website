import { extractEmailAddress } from "@/lib/enquiry";

export const DEFAULT_ADMIN_EMAIL = "theraqeshsuthar@gmail.com";
export const DEFAULT_NOTIFY_EMAIL = "hr@avasaralab.com";
export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export function schedulingAdminEmails(
  env: Record<string, string | undefined> = process.env,
) {
  const raw = env.SCHEDULING_ADMIN_EMAILS?.trim() || DEFAULT_ADMIN_EMAIL;
  return raw
    .split(",")
    .map((part) => extractEmailAddress(part.trim())?.toLowerCase() ?? "")
    .filter(Boolean);
}

export function isSchedulingAdmin(
  email: string | null | undefined,
  env: Record<string, string | undefined> = process.env,
) {
  const normalized = email?.trim().toLowerCase() ?? "";
  if (!normalized) return false;
  return schedulingAdminEmails(env).includes(normalized);
}

export function schedulingNotifyEmail(
  env: Record<string, string | undefined> = process.env,
) {
  return extractEmailAddress(env.SCHEDULING_NOTIFY_EMAIL?.trim() || DEFAULT_NOTIFY_EMAIL) ?? DEFAULT_NOTIFY_EMAIL;
}

export type GoogleCalendarConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  calendarId: string;
};

export function readGoogleCalendarConfig(
  env: Record<string, string | undefined> = process.env,
): GoogleCalendarConfig | null {
  const clientId = env.GOOGLE_CALENDAR_CLIENT_ID?.trim() ?? "";
  const clientSecret = env.GOOGLE_CALENDAR_CLIENT_SECRET?.trim() ?? "";
  const refreshToken = env.GOOGLE_CALENDAR_REFRESH_TOKEN?.trim() ?? "";
  if (!clientId || !clientSecret || !refreshToken) return null;
  return {
    clientId,
    clientSecret,
    refreshToken,
    calendarId: env.GOOGLE_CALENDAR_ID?.trim() || "primary",
  };
}

export function publicSiteOrigin(
  env: Record<string, string | undefined> = process.env,
) {
  const raw = env.NEXT_PUBLIC_SITE_URL?.trim() || env.BETTER_AUTH_URL?.trim() || "https://avasaralab.com";
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    return `${url.protocol}//${url.host}`;
  } catch {
    return "https://avasaralab.com";
  }
}
