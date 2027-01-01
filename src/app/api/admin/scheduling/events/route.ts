import { parseEventTypeInput } from "@/lib/scheduling/validation";
import { requireSchedulingAdminApi } from "@/server/modules/scheduling/admin";
import { listAllEventTypes, listRecentBookings, saveEventType, SchedulingError } from "@/server/modules/scheduling/service";

export async function GET(request: Request) {
  const admin = await requireSchedulingAdminApi(request);
  if (!admin.ok) return admin.response;
  const [events, bookings] = await Promise.all([listAllEventTypes(admin.db), listRecentBookings(admin.db)]);
  return Response.json({ events, bookings });
}

export async function POST(request: Request) {
  const admin = await requireSchedulingAdminApi(request);
  if (!admin.ok) return admin.response;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send the event type as JSON." }, { status: 400 });
  }
  const parsed = parseEventTypeInput(payload);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  try {
    const bundle = await saveEventType(admin.db, parsed.value);
    return Response.json({ event: bundle });
  } catch (error) {
    if (error instanceof SchedulingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: "The event type could not be saved." }, { status: 500 });
  }
}
