import { NextResponse } from "next/server";
const J = (d: any, init?: any) => NextResponse.json(d, { ...(init||{}), headers: { "Access-Control-Allow-Origin": "*", ...((init&&init.headers)||{}) } });
import { adminDb } from "@/lib/supabase";
import { parseKey, sha256Hex } from "@/lib/license";

export const dynamic = "force-dynamic";

// POST { key, hwid, device_name? } -> { ok, license_id, plan, expires_at } | { ok:false, reason }
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const key: string = body.key || "";
  const hwid: string = body.hwid || "";
  const deviceName: string | null = body.device_name || null;
  if (!key || !hwid) return J({ ok: false, reason: "missing_fields" }, { status: 400 });

  const normalized = parseKey(key);
  if (!normalized) return J({ ok: false, reason: "invalid_format" });

  const db = adminDb();
  const keyHash = sha256Hex(normalized);

  const { data: lic } = await db.from("licenses").select("*").eq("key_hash", keyHash).single();
  if (!lic) return J({ ok: false, reason: "not_found" });
  if (lic.status === "revoked") return J({ ok: false, reason: "revoked" });
  if (lic.expires_at && new Date(lic.expires_at).getTime() < Date.now())
    return J({ ok: false, reason: "expired" });

  const hwidHash = sha256Hex(hwid);

  const { data: existing } = await db
    .from("activations")
    .select("id,revoked_at")
    .eq("license_id", lic.id)
    .eq("hwid_hash", hwidHash)
    .maybeSingle();

  if (existing && !existing.revoked_at) {
    await db.from("activations").update({ last_seen: new Date().toISOString() }).eq("id", existing.id);
    return J({ ok: true, license_id: lic.id, plan: lic.plan, expires_at: lic.expires_at });
  }

  const { count } = await db
    .from("activations")
    .select("id", { count: "exact", head: true })
    .eq("license_id", lic.id)
    .is("revoked_at", null);
  if ((count || 0) >= lic.max_devices) {
    return J({ ok: false, reason: "device_conflict", max_devices: lic.max_devices });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const ua = req.headers.get("user-agent");
  await db.from("activations").upsert(
    {
      license_id: lic.id,
      hwid_hash: hwidHash,
      device_name: deviceName,
      ip,
      user_agent: ua,
      last_seen: new Date().toISOString(),
      revoked_at: null,
    },
    { onConflict: "license_id,hwid_hash" }
  );
  await db.from("events").insert({ license_id: lic.id, type: "activated", payload: { device_name: deviceName }, ip });

  return J({ ok: true, license_id: lic.id, plan: lic.plan, expires_at: lic.expires_at });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } });
}
