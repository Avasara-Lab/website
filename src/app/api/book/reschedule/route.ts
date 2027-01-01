import { isValidTimeZone } from "@/lib/scheduling/timezone";
import { clientRateKey, schedulingBookingLimiter } from "@/lib/rate-limit";
import { getDb } from "@/server/db/client";
import { rescheduleBooking, SchedulingError } from "@/server/modules/scheduling/service";

export async function POST(request: Request) {
  const limit = await schedulingBookingLimiter.consume(`reschedule:${clientRateKey(request)}`);
  if (!limit.allowed) {
    return Response.json({ error: "Too many requests. Wait a few minutes and try again." }, { status: 429 });
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send the reschedule request as JSON." }, { status: 400 });
  }
  const record = typeof payload === "object" && payload ? (payload as Record<string, unknown>) : {};
  const token = typeof record.token === "string" ? record.token : "";
  const start = typeof record.start === "string" ? record.start : "";
  const timezone = typeof record.timezone === "string" ? record.timezone : "UTC";
  if (!token || !start) return Response.json({ error: "Choose a new time." }, { status: 400 });
  if (!isValidTimeZone(timezone)) return Response.json({ error: "Choose a valid timezone." }, { status: 400 });
  try {
    const booking = await rescheduleBooking(getDb(), token, start, timezone);
    return Response.json({ rescheduled: true, booking });
  } catch (error) {
    if (error instanceof SchedulingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: "The booking could not be rescheduled." }, { status: 500 });
  }
}
