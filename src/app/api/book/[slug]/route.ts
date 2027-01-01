import { getDb } from "@/server/db/client";
import { loadEventBundleBySlug } from "@/server/modules/scheduling/service";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  try {
    const bundle = await loadEventBundleBySlug(getDb(), slug);
    if (!bundle || !bundle.event.active) {
      return Response.json({ error: "That event type is not available." }, { status: 404 });
    }
    return Response.json({
      event: {
        slug: bundle.event.slug,
        title: bundle.event.title,
        description: bundle.event.description,
        durationMinutes: bundle.event.durationMinutes,
        locationType: bundle.event.locationType,
        timezone: bundle.event.timezone,
        collectCompany: bundle.event.collectCompany,
        companyRequired: bundle.event.companyRequired,
        collectNotes: bundle.event.collectNotes,
      },
      questions: bundle.questions.map((question) => ({
        id: question.id,
        label: question.label,
        required: question.required,
      })),
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Booking is unavailable until the database is configured." }, { status: 503 });
  }
}
