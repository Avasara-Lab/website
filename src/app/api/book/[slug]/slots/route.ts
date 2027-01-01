import { getDb } from "@/server/db/client";
import { listSlotsForEvent, SchedulingError } from "@/server/modules/scheduling/service";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  try {
    const slots = await listSlotsForEvent(getDb(), slug);
    return Response.json({
      slots: slots.map((slot) => ({
        start: slot.start.toISOString(),
        end: slot.end.toISOString(),
      })),
    });
  } catch (error) {
    if (error instanceof SchedulingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: "Booking is unavailable until the database is configured." }, { status: 503 });
  }
}
