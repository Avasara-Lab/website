import { clientRateKey, schedulingBookingLimiter } from "@/lib/rate-limit";
import { getDb } from "@/server/db/client";
import { cancelBooking, SchedulingError } from "@/server/modules/scheduling/service";

export async function POST(request: Request) {
  const limit = await schedulingBookingLimiter.consume(`cancel:${clientRateKey(request)}`);
  if (!limit.allowed) {
    return Response.json({ error: "Too many requests. Wait a few minutes and try again." }, { status: 429 });
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send the cancel request as JSON." }, { status: 400 });
  }
  const token = typeof payload === "object" && payload && "token" in payload ? String((payload as { token: unknown }).token) : "";
  if (!token) return Response.json({ error: "Missing cancel token." }, { status: 400 });
  try {
    const result = await cancelBooking(getDb(), token);
    return Response.json({ cancelled: true, ...result });
  } catch (error) {
    if (error instanceof SchedulingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: "The booking could not be cancelled." }, { status: 500 });
  }
}
