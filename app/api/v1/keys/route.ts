import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { buildKey, randomId, sha256Hex } from "@/lib/license";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/v1/keys?status=&plan=&q=  → lista
export async function GET(req: Request) {
  if (!isAdminRequest()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const plan = url.searchParams.get("plan");
  const q = url.searchParams.get("q");

  let query = adminDb().from("licenses").select("*").order("created_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);
  if (plan) query = query.eq("plan", plan);
  if (q) query = query.or(`id.ilike.%${q}%,customer_name.ilike.%${q}%`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ keys: data });
}

// POST /api/v1/keys → gera N chaves
export async function POST(req: Request) {
  if (!isAdminRequest()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "body inválido" }, { status: 400 });
  }

  const plan: string = body.plan || "pro";
  const maxDevices: number = Number(body.max_devices || 1);
  const quantity: number = Math.min(Math.max(Number(body.quantity || 1), 1), 500);
  const customerName: string | null = body.customer_name || null;
  const customerContact: string | null = body.customer_contact || null;
  let expiresAt: string | null = body.expires_at || null; // ISO ou null (vitalícia)

  const expUnix = expiresAt ? Math.floor(new Date(expiresAt).getTime() / 1000) : null;

  const generated: { license_id: string; key: string }[] = [];
  const db = adminDb();

  for (let i = 0; i < quantity; i++) {
    const id = randomId("lic");
    const key = buildKey(); // MANEGER-XXXXX-XXXXX-XXXXX

    const { error } = await db.from("licenses").insert({
      id,
      key_hash: sha256Hex(key),
      plan,
      status: "active",
      expires_at: expiresAt,
      max_devices: maxDevices,
      customer_name: customerName,
      customer_contact: customerContact,
      metadata: {},
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await db.from("events").insert({ license_id: id, type: "generated", payload: { plan, exp: expUnix } });
    generated.push({ license_id: id, key });
  }

  return NextResponse.json({ keys: generated });
}
