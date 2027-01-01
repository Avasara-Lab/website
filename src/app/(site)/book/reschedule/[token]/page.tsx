import { Suspense } from "react";
import { RescheduleBooking } from "@/components/scheduling/manage-booking";
import { Section } from "@/components/section";
import { getDb } from "@/server/db/client";
import { findBookingByToken } from "@/server/modules/scheduling/service";

export const metadata = {
  title: "Reschedule booking",
  robots: { index: false, follow: false },
};

export default function RescheduleBookingPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Section>
      <Suspense fallback={<p className="text-sm text-muted">Loading the booking…</p>}>
        <RescheduleBody params={params} />
      </Suspense>
    </Section>
  );
}

async function RescheduleBody({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let slug = "";
  try {
    const found = await findBookingByToken(getDb(), token, "reschedule");
    slug = found?.event.slug ?? "";
  } catch {
    slug = "";
  }
  if (!slug) return <p className="text-sm text-muted">That reschedule link is not valid.</p>;
  return <RescheduleBooking token={token} slug={slug} />;
}
