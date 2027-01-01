"use client";

import { useEffect, useState } from "react";

export function CancelBooking({ token }: { token: string }) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("Cancel this booking? The time will open again.");

  async function cancel() {
    setStatus("saving");
    const response = await fetch("/api/book/cancel", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setStatus("error");
      setMessage(payload.error || "The booking could not be cancelled.");
      return;
    }
    setStatus("done");
    setMessage(payload.alreadyCancelled ? "This booking was already cancelled." : "The booking is cancelled.");
  }

  return (
    <div className="panel grid gap-4 rounded-xl p-6">
      <h1 className="text-3xl font-semibold text-navy">Cancel booking</h1>
      <p className="text-sm leading-6 text-muted">{message}</p>
      {status !== "done" ? (
        <button
          type="button"
          onClick={() => void cancel()}
          disabled={status === "saving"}
          className="inline-flex min-h-11 w-fit items-center rounded-lg bg-btn px-5 text-sm font-semibold text-on-btn"
        >
          {status === "saving" ? "Cancelling…" : "Cancel booking"}
        </button>
      ) : null}
    </div>
  );
}

export function RescheduleBooking({ token, slug }: { token: string; slug: string }) {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const [slots, setSlots] = useState<{ start: string }[]>([]);
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch(`/api/book/${slug}/slots`)
      .then((response) => response.json())
      .then((payload) => setSlots(payload.slots ?? []))
      .catch(() => setMessage("Available times could not load."));
  }, [slug]);

  async function save() {
    const response = await fetch("/api/book/reschedule", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, start: selected, timezone }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "The booking could not be rescheduled.");
      return;
    }
    setDone(true);
    setMessage("The booking has a new time.");
  }

  return (
    <div className="panel grid gap-4 rounded-xl p-6">
      <h1 className="text-3xl font-semibold text-navy">Reschedule booking</h1>
      <p className="text-sm text-muted">Times are shown in {timezone}.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {slots.map((slot) => (
          <button
            key={slot.start}
            type="button"
            onClick={() => setSelected(slot.start)}
            className={`min-h-11 rounded-lg border px-3 text-sm ${
              selected === slot.start ? "border-btn bg-btn text-on-btn" : "border-line bg-surface"
            }`}
          >
            {new Intl.DateTimeFormat("en-GB", {
              timeZone: timezone,
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "numeric",
              minute: "2-digit",
            }).format(new Date(slot.start))}
          </button>
        ))}
      </div>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
      {!done ? (
        <button
          type="button"
          disabled={!selected}
          onClick={() => void save()}
          className="inline-flex min-h-11 w-fit items-center rounded-lg bg-btn px-5 text-sm font-semibold text-on-btn disabled:opacity-50"
        >
          Save new time
        </button>
      ) : null}
    </div>
  );
}
