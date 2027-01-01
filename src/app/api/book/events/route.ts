import { getDb } from "@/server/db/client";
import { listActiveEventTypes } from "@/server/modules/scheduling/service";

export async function GET() {
  try {
    const events = await listActiveEventTypes(getDb());
    return Response.json({
      events: events.map((event) => ({
        slug: event.slug,
        title: event.title,
        description: event.description,
        durationMinutes: event.durationMinutes,
        locationType: event.locationType,
      })),
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Booking is unavailable until the database is configured." }, { status: 503 });
  }
}
