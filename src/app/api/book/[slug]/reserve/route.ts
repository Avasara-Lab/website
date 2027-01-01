import { parseBookingInput } from "@/lib/scheduling/validation";
import { clientRateKey, schedulingBookingLimiter } from "@/lib/rate-limit";
import { getDb } from "@/server/db/client";
import { createBooking, SchedulingError } from "@/server/modules/scheduling/service";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const limit = await schedulingBookingLimiter.consume(clientRateKey(request));
  if (!limit.allowed) {
    return Response.json(
      { error: "Too many booking attempts from this network. Wait a few minutes and try again." },
      { status: 429, headers: { "retry-after": String(limit.retryAfterSeconds) } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send the booking as JSON." }, { status: 400 });
  }
  const parsed = parseBookingInput(payload);
  if (!parsed.ok && parsed.honeypot) {
    return Response.json({ accepted: true }, { status: 200 });
  }
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const booking = await createBooking(getDb(), slug, parsed.value);
    return Response.json({ booked: true, booking });
  } catch (error) {
    if (error instanceof SchedulingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: "The booking could not be saved." }, { status: 500 });
  }
}
