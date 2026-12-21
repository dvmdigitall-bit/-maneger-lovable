import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST { expires_at: ISO }  → renova a licença (atualiza expires_at e reativa)
// Observação: a chave textual tem "exp" assinado; se quiser nova chave com novo exp,
// use new_key:true (o admin deve reemitir). Aqui atualizamos o registro no banco e o
// servidor de activate/heartbeat passa a confiar no expires_at do banco.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!isAdminRequest()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const expiresAt = body.expires_at || null;
  const db = adminDb();
  const { error } = await db
    .from("licenses")
    .update({ expires_at: expiresAt, status: "active", revoked_at: null })
    .eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await db.from("events").insert({ license_id: params.id, type: "renewed", payload: { expires_at: expiresAt } });
  return NextResponse.json({ ok: true });
}
