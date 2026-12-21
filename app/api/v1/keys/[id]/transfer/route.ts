import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST → desvincula todos os dispositivos (HWIDs) da licença.
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = adminDb();
  const { error } = await db
    .from("activations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("license_id", params.id)
    .is("revoked_at", null);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await db.from("events").insert({ license_id: params.id, type: "transfer", payload: {} });
  return NextResponse.json({ ok: true });
}
