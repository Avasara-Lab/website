import Link from "next/link";
import { Suspense } from "react";
import { Eyebrow, Section } from "@/components/section";
import { pageMetadata } from "@/lib/site";
import { getDb } from "@/server/db/client";
import { listActiveEventTypes } from "@/server/modules/scheduling/service";

export const metadata = pageMetadata({
  title: "Book a meeting",
  description: "Choose an Avasara Lab meeting and pick a time that works in your timezone.",
  path: "/book",
});

export default function BookIndexPage() {
  return (
    <Section>
      <Eyebrow>Scheduling</Eyebrow>
      <h1 className="max-w-3xl text-4xl font-medium text-navy sm:text-5xl">Book a meeting.</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
        Pick an event type, then choose a time. Times can be shown in your timezone.
      </p>
      <div className="mt-10">
        <Suspense fallback={<p className="text-sm text-muted">Loading event types…</p>}>
          <EventList />
        </Suspense>
      </div>
    </Section>
  );
}

async function EventList() {
  let events: Awaited<ReturnType<typeof listActiveEventTypes>> | null = null;
  try {
    events = await listActiveEventTypes(getDb());
  } catch {
    events = null;
  }
  if (!events) {
    return <p className="text-sm text-muted">Booking is unavailable until the database is configured.</p>;
  }
  if (!events.length) {
    return <p className="text-sm text-muted">No meetings are open for booking right now.</p>;
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {events.map((event) => (
        <li key={event.id} className="panel panel-hover rounded-xl p-5">
          <h2 className="text-xl font-semibold text-navy">{event.title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{event.description}</p>
          <p className="mt-3 text-sm text-ink">{event.durationMinutes} minutes</p>
          <Link href={`/book/${event.slug}`} className="mt-4 inline-flex text-sm font-semibold text-cyan">
            See available times
          </Link>
        </li>
      ))}
    </ul>
  );
}
