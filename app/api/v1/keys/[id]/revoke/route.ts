import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = adminDb();
  const { error } = await db
    .from("licenses")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await db.from("events").insert({ license_id: params.id, type: "revoked", payload: {} });
  return NextResponse.json({ ok: true });
}
