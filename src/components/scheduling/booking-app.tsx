"use client";

import { useEffect, useMemo, useState } from "react";

type EventInfo = {
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  locationType: string;
  timezone: string;
  collectCompany: boolean;
  companyRequired: boolean;
  collectNotes: boolean;
};

type Question = { id: string; label: string; required: boolean };
type Slot = { start: string; end: string };

const COMMON_ZONES = [
  "Asia/Kolkata",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
];

export function BookingApp({ slug }: { slug: string }) {
  const detected = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);
  const [timezone, setTimezone] = useState(detected);
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [status, setStatus] = useState<"loading" | "ready" | "saving" | "done" | "error">("loading");
  const [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState<{
    start: string;
    location: string;
    emailNote: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setStatus("loading");
      const [eventRes, slotsRes] = await Promise.all([
        fetch(`/api/book/${slug}`),
        fetch(`/api/book/${slug}/slots`),
      ]);
      const eventJson = await eventRes.json();
      const slotsJson = await slotsRes.json();
      if (cancelled) return;
      if (!eventRes.ok) {
        setStatus("error");
        setMessage(eventJson.error || "This event is not available.");
        return;
      }
      setEvent(eventJson.event);
      setQuestions(eventJson.questions ?? []);
      setSlots(slotsJson.slots ?? []);
      setStatus("ready");
    }
    load().catch(() => {
      if (!cancelled) {
        setStatus("error");
        setMessage("The booking calendar could not load.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const days = useMemo(() => groupSlots(slots, timezone), [slots, timezone]);
  const activeDay = selectedDay || days[0]?.key || "";
  const daySlots = days.find((day) => day.key === activeDay)?.slots ?? [];

  async function onSubmit(formData: FormData) {
    if (!selectedSlot) {
      setMessage("Choose a time.");
      return;
    }
    setStatus("saving");
    setMessage("");
    const answers: Record<string, string> = {};
    for (const question of questions) {
      answers[question.id] = String(formData.get(`q_${question.id}`) ?? "");
    }
    const response = await fetch(`/api/book/${slug}/reserve`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        start: selectedSlot,
        name: formData.get("name"),
        email: formData.get("email"),
        company: formData.get("company"),
        notes: formData.get("notes"),
        timezone,
        answers,
        company_website: formData.get("company_website"),
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setStatus("ready");
      setMessage(payload.error || "The booking could not be saved.");
      return;
    }
    const emailNote =
      payload.booking?.inviteeEmailId
        ? "A confirmation email is on its way."
        : payload.booking?.emailConfigured
          ? "The booking is saved. The confirmation email was not accepted by the mail provider."
          : "The booking is saved. Confirmation email is not configured on this server.";
    setConfirmation({
      start: payload.booking.start,
      location: payload.booking.location,
      emailNote,
    });
    setStatus("done");
  }

  if (status === "loading") {
    return <p className="text-sm text-muted">Loading available times…</p>;
  }
  if (status === "error" || !event) {
    return <p className="text-sm text-danger">{message || "This event is not available."}</p>;
  }
  if (status === "done" && confirmation) {
    return (
      <div className="panel rounded-xl p-6">
        <h2 className="text-2xl font-semibold text-navy">You are booked.</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          {formatSlot(confirmation.start, timezone)} · {timezone}
        </p>
        <p className="mt-2 text-sm leading-6 text-ink">{confirmation.location}</p>
        <p className="mt-4 text-sm leading-6 text-muted">{confirmation.emailNote}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
      <aside className="panel rounded-xl p-5">
        <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">Avasara Lab</p>
        <h1 className="mt-3 text-3xl font-semibold text-navy">{event.title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{event.description}</p>
        <dl className="mt-5 grid gap-2 text-sm text-ink">
          <div>
            <dt className="text-muted">Duration</dt>
            <dd>{event.durationMinutes} minutes</dd>
          </div>
          <div>
            <dt className="text-muted">Location</dt>
            <dd>{locationLabel(event.locationType)}</dd>
          </div>
        </dl>
        <label className="mt-5 block text-sm">
          <span className="text-muted">Show times in</span>
          <select
            className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink"
            value={timezone}
            onChange={(event) => {
              setTimezone(event.target.value);
              setSelectedDay("");
              setSelectedSlot("");
            }}
          >
            {[detected, ...COMMON_ZONES.filter((zone) => zone !== detected)].map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
      </aside>

      <div className="grid gap-6">
        <section className="panel rounded-xl p-5">
          <h2 className="text-lg font-semibold text-navy">Choose a day</h2>
          {days.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No times are open in the current booking window.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {days.map((day) => (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day.key);
                    setSelectedSlot("");
                  }}
                  className={`min-h-11 rounded-lg border px-3 text-sm ${
                    activeDay === day.key ? "border-btn bg-btn text-on-btn" : "border-line bg-surface text-ink"
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="panel rounded-xl p-5">
          <h2 className="text-lg font-semibold text-navy">Choose a time</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {daySlots.map((slot) => (
              <button
                key={slot.start}
                type="button"
                onClick={() => setSelectedSlot(slot.start)}
                className={`min-h-11 rounded-lg border px-3 text-sm ${
                  selectedSlot === slot.start ? "border-btn bg-btn text-on-btn" : "border-line bg-surface text-ink"
                }`}
              >
                {formatTime(slot.start, timezone)}
              </button>
            ))}
          </div>
        </section>

        {selectedSlot ? (
          <form
            className="panel grid gap-4 rounded-xl p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void onSubmit(new FormData(event.currentTarget));
            }}
          >
            <h2 className="text-lg font-semibold text-navy">Your details</h2>
            <p className="text-sm text-muted">
              {formatSlot(selectedSlot, timezone)} · {timezone}
            </p>
            <label className="grid gap-1 text-sm">
              Name
              <input name="name" required minLength={2} className="rounded-lg border border-line bg-surface px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm">
              Email
              <input name="email" type="email" required className="rounded-lg border border-line bg-surface px-3 py-2" />
            </label>
            {event.collectCompany ? (
              <label className="grid gap-1 text-sm">
                Company
                <input
                  name="company"
                  required={event.companyRequired}
                  minLength={event.companyRequired ? 2 : undefined}
                  className="rounded-lg border border-line bg-surface px-3 py-2"
                />
              </label>
            ) : null}
            {event.collectNotes ? (
              <label className="grid gap-1 text-sm">
                Notes
                <textarea name="notes" rows={3} className="rounded-lg border border-line bg-surface px-3 py-2" />
              </label>
            ) : null}
            {questions.map((question) => (
              <label key={question.id} className="grid gap-1 text-sm">
                {question.label}
                <input
                  name={`q_${question.id}`}
                  required={question.required}
                  className="rounded-lg border border-line bg-surface px-3 py-2"
                />
              </label>
            ))}
            <div className="hidden" aria-hidden="true">
              <label>
                Company website
                <input name="company_website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            {message ? <p className="text-sm text-danger">{message}</p> : null}
            <button
              type="submit"
              disabled={status === "saving"}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-btn px-5 text-sm font-semibold text-on-btn"
            >
              {status === "saving" ? "Booking…" : "Confirm booking"}
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

function groupSlots(slots: Slot[], timeZone: string) {
  const groups = new Map<string, Slot[]>();
  for (const slot of slots) {
    const key = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
      new Date(slot.start),
    );
    const list = groups.get(key) ?? [];
    list.push(slot);
    groups.set(key, list);
  }
  return [...groups.entries()].map(([key, daySlots]) => ({
    key,
    label: new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(new Date(daySlots[0].start)),
    slots: daySlots,
  }));
}

function formatTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

function formatSlot(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

function locationLabel(type: string) {
  if (type === "google_meet") return "Google Meet";
  if (type === "phone") return "Phone";
  return "Custom URL";
}
