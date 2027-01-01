"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type EventRow = {
  id: string;
  title: string;
  slug: string;
  durationMinutes: number;
  active: boolean;
};

type BookingRow = {
  id: string;
  startsAt: string;
  status: string;
  inviteeName: string;
  inviteeEmail: string;
  title: string;
};

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const emptyForm = {
  title: "",
  slug: "",
  description: "",
  durationMinutes: 15,
  locationType: "google_meet",
  locationValue: "",
  timezone: "Asia/Kolkata",
  bufferBeforeMinutes: 0,
  bufferAfterMinutes: 0,
  minNoticeMinutes: 240,
  bookingWindowDays: 30,
  maxBookingsPerDay: "",
  collectCompany: true,
  companyRequired: false,
  collectNotes: true,
  active: true,
  availability: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, startTime: "19:00", endTime: "01:00" })),
  questions: [] as { label: string; required: boolean }[],
};

export function AdminSchedulingApp() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  async function reload() {
    const response = await fetch("/api/admin/scheduling/events");
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "Could not load scheduling.");
      return;
    }
    setEvents(payload.events);
    setBookings(payload.bookings);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/scheduling/events")
      .then(async (response) => {
        const payload = await response.json();
        if (cancelled) return;
        if (!response.ok) {
          setMessage(payload.error || "Could not load scheduling.");
          return;
        }
        setEvents(payload.events);
        setBookings(payload.bookings);
      })
      .catch(() => {
        if (!cancelled) setMessage("Could not load scheduling.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function edit(id: string) {
    const response = await fetch(`/api/admin/scheduling/events/${id}`);
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "Could not load that event type.");
      return;
    }
    setEditingId(id);
    setForm({
      title: payload.event.title,
      slug: payload.event.slug,
      description: payload.event.description,
      durationMinutes: payload.event.durationMinutes,
      locationType: payload.event.locationType,
      locationValue: payload.event.locationValue,
      timezone: payload.event.timezone,
      bufferBeforeMinutes: payload.event.bufferBeforeMinutes,
      bufferAfterMinutes: payload.event.bufferAfterMinutes,
      minNoticeMinutes: payload.event.minNoticeMinutes,
      bookingWindowDays: payload.event.bookingWindowDays,
      maxBookingsPerDay: payload.event.maxBookingsPerDay ?? "",
      collectCompany: payload.event.collectCompany,
      companyRequired: Boolean(payload.event.companyRequired),
      collectNotes: payload.event.collectNotes,
      active: payload.event.active,
      availability: payload.windows.map((window: { weekday: number; startTime: string; endTime: string }) => ({
        weekday: window.weekday,
        startTime: window.startTime,
        endTime: window.endTime,
      })),
      questions: payload.questions.map((question: { label: string; required: boolean }) => ({
        label: question.label,
        required: question.required,
      })),
    });
  }

  async function save() {
    setMessage("");
    const body = {
      ...form,
      durationMinutes: Number(form.durationMinutes),
      bufferBeforeMinutes: Number(form.bufferBeforeMinutes),
      bufferAfterMinutes: Number(form.bufferAfterMinutes),
      minNoticeMinutes: Number(form.minNoticeMinutes),
      bookingWindowDays: Number(form.bookingWindowDays),
      maxBookingsPerDay: form.maxBookingsPerDay === "" ? null : Number(form.maxBookingsPerDay),
    };
    const response = await fetch(editingId ? `/api/admin/scheduling/events/${editingId}` : "/api/admin/scheduling/events", {
      method: editingId ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "Could not save.");
      return;
    }
    setEditingId(null);
    setForm(emptyForm);
    await reload();
  }

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold text-navy">Scheduling</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Create event types, set weekly hours, and review upcoming bookings. Public pages stay at /book.
          </p>
        </div>
        <Link href="/book" className="text-sm font-semibold text-cyan">
          Open public booking
        </Link>
      </div>

      {message ? <p className="text-sm text-danger">{message}</p> : null}

      <section className="panel rounded-xl p-5">
        <h2 className="text-lg font-semibold text-navy">Event types</h2>
        <ul className="mt-4 grid gap-3">
          {events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
              <div>
                <p className="font-semibold text-navy">{event.title}</p>
                <p className="text-sm text-muted">
                  /book/{event.slug} · {event.durationMinutes} min · {event.active ? "Active" : "Disabled"}
                </p>
              </div>
              <button type="button" className="text-sm font-semibold text-cyan" onClick={() => void edit(event.id)}>
                Edit
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel grid gap-4 rounded-xl p-5">
        <h2 className="text-lg font-semibold text-navy">{editingId ? "Edit event type" : "New event type"}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Title" value={form.title} onChange={(title) => setForm({ ...form, title })} />
          <Field label="URL slug" value={form.slug} onChange={(slug) => setForm({ ...form, slug })} />
          <Field label="Duration (minutes)" value={String(form.durationMinutes)} onChange={(value) => setForm({ ...form, durationMinutes: Number(value) })} />
          <label className="grid gap-1 text-sm">
            Location
            <select
              className="rounded-lg border border-line bg-surface px-3 py-2"
              value={form.locationType}
              onChange={(event) => setForm({ ...form, locationType: event.target.value })}
            >
              <option value="google_meet">Google Meet</option>
              <option value="phone">Phone</option>
              <option value="custom_url">Custom URL</option>
            </select>
          </label>
          <Field label="Location detail" value={form.locationValue} onChange={(locationValue) => setForm({ ...form, locationValue })} />
          <Field label="Timezone" value={form.timezone} onChange={(timezone) => setForm({ ...form, timezone })} />
          <Field label="Buffer before (minutes)" value={String(form.bufferBeforeMinutes)} onChange={(value) => setForm({ ...form, bufferBeforeMinutes: Number(value) })} />
          <Field label="Buffer after (minutes)" value={String(form.bufferAfterMinutes)} onChange={(value) => setForm({ ...form, bufferAfterMinutes: Number(value) })} />
          <Field label="Minimum notice (minutes)" value={String(form.minNoticeMinutes)} onChange={(value) => setForm({ ...form, minNoticeMinutes: Number(value) })} />
          <Field label="Booking window (days)" value={String(form.bookingWindowDays)} onChange={(value) => setForm({ ...form, bookingWindowDays: Number(value) })} />
          <Field
            label="Max bookings per day"
            value={String(form.maxBookingsPerDay)}
            onChange={(maxBookingsPerDay) => setForm({ ...form, maxBookingsPerDay })}
          />
        </div>
        <label className="grid gap-1 text-sm">
          Description
          <textarea
            className="rounded-lg border border-line bg-surface px-3 py-2"
            rows={3}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.collectCompany} onChange={(event) => setForm({ ...form, collectCompany: event.target.checked })} />
            Ask for company
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.companyRequired} onChange={(event) => setForm({ ...form, companyRequired: event.target.checked })} />
            Require company
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.collectNotes} onChange={(event) => setForm({ ...form, collectNotes: event.target.checked })} />
            Ask for notes
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
            Active
          </label>
        </div>
        <div>
          <p className="text-sm font-semibold text-navy">Weekly availability</p>
          <div className="mt-3 grid gap-2">
            {form.availability.map((window, index) => (
              <div key={`${window.weekday}-${index}`} className="grid gap-2 sm:grid-cols-4">
                <select
                  className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                  value={window.weekday}
                  onChange={(event) => {
                    const availability = [...form.availability];
                    availability[index] = { ...window, weekday: Number(event.target.value) };
                    setForm({ ...form, availability });
                  }}
                >
                  {WEEKDAYS.map((label, weekday) => (
                    <option key={label} value={weekday}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                  value={window.startTime}
                  onChange={(event) => {
                    const availability = [...form.availability];
                    availability[index] = { ...window, startTime: event.target.value };
                    setForm({ ...form, availability });
                  }}
                />
                <input
                  className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                  value={window.endTime}
                  onChange={(event) => {
                    const availability = [...form.availability];
                    availability[index] = { ...window, endTime: event.target.value };
                    setForm({ ...form, availability });
                  }}
                />
                <button
                  type="button"
                  className="text-sm text-danger"
                  onClick={() => setForm({ ...form, availability: form.availability.filter((_, item) => item !== index) })}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-3 text-sm font-semibold text-cyan"
            onClick={() =>
              setForm({
                ...form,
                availability: [...form.availability, { weekday: 1, startTime: "09:00", endTime: "17:00" }],
              })
            }
          >
            Add window
          </button>
        </div>
        <div>
          <p className="text-sm font-semibold text-navy">Custom questions</p>
          <div className="mt-3 grid gap-2">
            {form.questions.map((question, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                <input
                  className="rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                  value={question.label}
                  onChange={(event) => {
                    const questions = [...form.questions];
                    questions[index] = { ...question, label: event.target.value };
                    setForm({ ...form, questions });
                  }}
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={question.required}
                    onChange={(event) => {
                      const questions = [...form.questions];
                      questions[index] = { ...question, required: event.target.checked };
                      setForm({ ...form, questions });
                    }}
                  />
                  Required
                </label>
                <button
                  type="button"
                  className="text-sm text-danger"
                  onClick={() => setForm({ ...form, questions: form.questions.filter((_, item) => item !== index) })}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-3 text-sm font-semibold text-cyan"
            onClick={() => setForm({ ...form, questions: [...form.questions, { label: "", required: false }] })}
          >
            Add question
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void save()} className="min-h-11 rounded-lg bg-btn px-5 text-sm font-semibold text-on-btn">
            Save event type
          </button>
          {editingId ? (
            <button
              type="button"
              className="min-h-11 rounded-lg border border-line px-5 text-sm"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel edit
            </button>
          ) : null}
        </div>
      </section>

      <section className="panel rounded-xl p-5">
        <h2 className="text-lg font-semibold text-navy">Bookings</h2>
        <ul className="mt-4 grid gap-3 text-sm">
          {bookings.map((booking) => (
            <li key={booking.id} className="border-b border-line pb-3">
              <p className="font-semibold text-navy">
                {booking.title} · {booking.inviteeName}
              </p>
              <p className="text-muted">
                {new Date(booking.startsAt).toISOString()} · {booking.inviteeEmail} · {booking.status}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      <input className="rounded-lg border border-line bg-surface px-3 py-2" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
