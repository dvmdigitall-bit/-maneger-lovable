import { NextResponse } from "next/server";
const J = (d: any, init?: any) => NextResponse.json(d, { ...(init||{}), headers: { "Access-Control-Allow-Origin": "*", ...((init&&init.headers)||{}) } });
import { adminDb } from "@/lib/supabase";
import { sha256Hex } from "@/lib/license";

export const dynamic = "force-dynamic";

// POST { license_id, hwid } → { ok, revoked, plan, expires_at }
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const licenseId: string = body.license_id || "";
  const hwid: string = body.hwid || "";
  if (!licenseId || !hwid) return J({ ok: false, reason: "missing_fields" }, { status: 400 });

  const db = adminDb();
  const { data: lic } = await db.from("licenses").select("*").eq("id", licenseId).single();
  if (!lic) return J({ ok: false, revoked: true, reason: "not_found" });

  const hwidHash = sha256Hex(hwid);
  const { data: act } = await db
    .from("activations")
    .select("id,revoked_at")
    .eq("license_id", licenseId)
    .eq("hwid_hash", hwidHash)
    .maybeSingle();

  const revoked =
    lic.status === "revoked" ||
    !act ||
    !!act?.revoked_at ||
    (lic.expires_at && new Date(lic.expires_at).getTime() < Date.now());

  if (act && !revoked) {
    await db.from("activations").update({ last_seen: new Date().toISOString() }).eq("id", act.id);
  }

  return J({
    ok: !revoked,
    revoked,
    plan: lic.plan,
    expires_at: lic.expires_at,
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } });
}
