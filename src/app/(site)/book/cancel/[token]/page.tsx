import { Suspense } from "react";
import { CancelBooking } from "@/components/scheduling/manage-booking";
import { Section } from "@/components/section";

export const metadata = {
  title: "Cancel booking",
  robots: { index: false, follow: false },
};

export default function CancelBookingPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Section>
      <Suspense fallback={<p className="text-sm text-muted">Loading the cancel link…</p>}>
        <CancelBody params={params} />
      </Suspense>
    </Section>
  );
}

async function CancelBody({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CancelBooking token={token} />;
}
