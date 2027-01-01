import { readGoogleCalendarConfig, type GoogleCalendarConfig } from "@/lib/scheduling/config";

type TokenCache = { accessToken: string; expiresAt: number };

const globalForGoogle = globalThis as unknown as { avasaraGoogleToken?: TokenCache };

export async function googleBusyIntervals(
  timeMin: Date,
  timeMax: Date,
  config = readGoogleCalendarConfig(),
): Promise<{ start: Date; end: Date }[]> {
  if (!config) return [];
  const accessToken = await googleAccessToken(config);
  const response = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      items: [{ id: config.calendarId }],
    }),
  });
  if (!response.ok) {
    console.error("Google Calendar free/busy failed", response.status);
    return [];
  }
  const payload = (await response.json()) as {
    calendars?: Record<string, { busy?: { start: string; end: string }[] }>;
  };
  const busy = payload.calendars?.[config.calendarId]?.busy ?? [];
  return busy.map((item) => ({ start: new Date(item.start), end: new Date(item.end) }));
}

export async function createGoogleMeetEvent(input: {
  title: string;
  description: string;
  start: Date;
  end: Date;
  attendeeEmail: string;
  attendeeName: string;
  timeZone: string;
  config?: GoogleCalendarConfig | null;
}): Promise<{ eventId: string; meetLink: string } | null> {
  const config = input.config ?? readGoogleCalendarConfig();
  if (!config) return null;
  const accessToken = await googleAccessToken(config);
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(config.calendarId)}/events?conferenceDataVersion=1&sendUpdates=none`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${accessToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        summary: input.title,
        description: input.description,
        start: { dateTime: input.start.toISOString(), timeZone: input.timeZone },
        end: { dateTime: input.end.toISOString(), timeZone: input.timeZone },
        attendees: [{ email: input.attendeeEmail, displayName: input.attendeeName }],
        conferenceData: {
          createRequest: {
            requestId: `avasara-${input.start.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
            conferenceSolutionKey: { type: "hangoutsMeet" },
          },
        },
      }),
    },
  );
  if (!response.ok) {
    console.error("Google Calendar event create failed", response.status, await response.text());
    return null;
  }
  const payload = (await response.json()) as {
    id?: string;
    hangoutLink?: string;
    conferenceData?: { entryPoints?: { entryPointType?: string; uri?: string }[] };
  };
  const meetLink =
    payload.hangoutLink ||
    payload.conferenceData?.entryPoints?.find((entry) => entry.entryPointType === "video")?.uri ||
    "";
  if (!payload.id) return null;
  return { eventId: payload.id, meetLink };
}

export async function updateGoogleEvent(input: {
  eventId: string;
  start: Date;
  end: Date;
  timeZone: string;
  config?: GoogleCalendarConfig | null;
}) {
  const config = input.config ?? readGoogleCalendarConfig();
  if (!config) return false;
  const accessToken = await googleAccessToken(config);
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(config.calendarId)}/events/${encodeURIComponent(input.eventId)}?conferenceDataVersion=1&sendUpdates=none`,
    {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${accessToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        start: { dateTime: input.start.toISOString(), timeZone: input.timeZone },
        end: { dateTime: input.end.toISOString(), timeZone: input.timeZone },
      }),
    },
  );
  if (!response.ok) {
    console.error("Google Calendar event update failed", response.status);
    return false;
  }
  return true;
}

export async function deleteGoogleEvent(eventId: string, config = readGoogleCalendarConfig()) {
  if (!config) return false;
  const accessToken = await googleAccessToken(config);
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(config.calendarId)}/events/${encodeURIComponent(eventId)}?sendUpdates=none`,
    {
      method: "DELETE",
      headers: { authorization: `Bearer ${accessToken}` },
    },
  );
  if (!response.ok && response.status !== 404 && response.status !== 410) {
    console.error("Google Calendar event delete failed", response.status);
    return false;
  }
  return true;
}

async function googleAccessToken(config: GoogleCalendarConfig) {
  const cached = globalForGoogle.avasaraGoogleToken;
  if (cached && cached.expiresAt > Date.now() + 30_000) return cached.accessToken;
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: config.refreshToken,
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    throw new Error("Google Calendar token refresh failed.");
  }
  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) throw new Error("Google Calendar token refresh returned no access token.");
  globalForGoogle.avasaraGoogleToken = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + Math.max(60, payload.expires_in ?? 3600) * 1000,
  };
  return payload.access_token;
}
