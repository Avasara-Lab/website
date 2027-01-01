import { parseEventTypeInput } from "@/lib/scheduling/validation";
import { requireSchedulingAdminApi } from "@/server/modules/scheduling/admin";
import { loadEventBundle, saveEventType, SchedulingError } from "@/server/modules/scheduling/service";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireSchedulingAdminApi(request);
  if (!admin.ok) return admin.response;
  const { id } = await context.params;
  const bundle = await loadEventBundle(admin.db, id);
  if (!bundle) return Response.json({ error: "That event type was not found." }, { status: 404 });
  return Response.json(bundle);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireSchedulingAdminApi(request);
  if (!admin.ok) return admin.response;
  const { id } = await context.params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send the event type as JSON." }, { status: 400 });
  }
  const parsed = parseEventTypeInput(payload);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  try {
    const bundle = await saveEventType(admin.db, parsed.value, id);
    return Response.json({ event: bundle });
  } catch (error) {
    if (error instanceof SchedulingError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json({ error: "The event type could not be saved." }, { status: 500 });
  }
}
