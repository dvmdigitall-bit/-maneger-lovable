import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = adminDb();
  const { data: license, error } = await db.from("licenses").select("*").eq("id", params.id).single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  const { data: devices } = await db
    .from("activations")
    .select("*")
    .eq("license_id", params.id)
    .order("last_seen", { ascending: false });
  const { data: events } = await db
    .from("events")
    .select("*")
    .eq("license_id", params.id)
    .order("ts", { ascending: false })
    .limit(100);
  return NextResponse.json({ license, devices: devices || [], events: events || [] });
}
