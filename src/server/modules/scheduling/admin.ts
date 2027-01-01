import { isSchedulingAdmin } from "@/lib/scheduling/config";
import { readSession } from "@/server/auth/context";
import { getDb } from "@/server/db/client";
import { redirect } from "next/navigation";

export async function requireSchedulingAdmin() {
  const session = await readSession();
  if (!session) redirect("/login?next=/admin/scheduling");
  if (!isSchedulingAdmin(session.user.email)) {
    return { ok: false as const, email: session.user.email };
  }
  return {
    ok: true as const,
    db: getDb(),
    email: session.user.email,
    name: session.user.name,
  };
}

export async function requireSchedulingAdminApi(request: Request) {
  const session = await readSession(request.headers);
  if (!session) {
    return { ok: false as const, response: Response.json({ error: "Sign in required." }, { status: 401 }) };
  }
  if (!isSchedulingAdmin(session.user.email)) {
    return { ok: false as const, response: Response.json({ error: "Admin access required." }, { status: 403 }) };
  }
  return { ok: true as const, db: getDb(), email: session.user.email };
}
