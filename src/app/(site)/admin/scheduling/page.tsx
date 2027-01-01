import { Suspense } from "react";
import { AdminSchedulingApp } from "@/components/scheduling/admin-app";
import { Section } from "@/components/section";
import { requireSchedulingAdmin } from "@/server/modules/scheduling/admin";

export const metadata = {
  title: "Scheduling admin",
  robots: { index: false, follow: false },
};

export default function AdminSchedulingPage() {
  return (
    <Section>
      <Suspense fallback={<p className="text-sm text-muted">Checking admin access…</p>}>
        <AdminGate />
      </Suspense>
    </Section>
  );
}

async function AdminGate() {
  const admin = await requireSchedulingAdmin();
  if (!admin.ok) {
    return (
      <div className="panel rounded-xl p-6">
        <h1 className="text-2xl font-semibold text-navy">Admin access required</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          This scheduling area is limited to allowlisted administrators. Signed in as {admin.email}.
        </p>
      </div>
    );
  }
  return <AdminSchedulingApp />;
}
