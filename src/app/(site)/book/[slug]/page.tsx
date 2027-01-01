import { Suspense } from "react";
import { BookingApp } from "@/components/scheduling/booking-app";
import { Section } from "@/components/section";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return pageMetadata({
    title: "Book a meeting",
    description: "Choose a time for an Avasara Lab meeting.",
    path: `/book/${slug}`,
  });
}

export default function BookEventPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Section>
      <Suspense fallback={<p className="text-sm text-muted">Loading the booking calendar…</p>}>
        <BookEvent params={params} />
      </Suspense>
    </Section>
  );
}

async function BookEvent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BookingApp slug={slug} />;
}
