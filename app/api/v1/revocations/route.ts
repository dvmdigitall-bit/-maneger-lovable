import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// GET ?since=<ISO> → { revoked:[license_id...], ts }
export async function GET(req: Request) {
  const since = new URL(req.url).searchParams.get("since");
  let query = adminDb().from("licenses").select("id").eq("status", "revoked");
  if (since) query = query.gte("revoked_at", since);
  const { data, error } = await query.limit(5000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ revoked: (data || []).map((r) => r.id), ts: new Date().toISOString() });
}
