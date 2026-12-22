import Link from "next/link";
import { adminDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let licenses: any[] | null = null;
  let activations: any[] | null = null;
  let dbError: string | null = null;
  try {
    const db = adminDb();
    const [l, a] = await Promise.all([
      db.from("licenses").select("id,status,plan,expires_at"),
      db.from("activations").select("id,revoked_at"),
    ]);
    if (l.error) dbError = l.error.message;
    if (a.error) dbError = a.error.message;
    licenses = l.data;
    activations = a.data;
  } catch (e: any) {
    dbError = e?.message || String(e);
  }

  const all = licenses || [];
  const act = activations || [];
  const active = all.filter((l) => l.status === "active").length;
  const revoked = all.filter((l) => l.status === "revoked").length;
  const soon = all.filter((l) => {
    if (!l.expires_at) return false;
    const d = new Date(l.expires_at).getTime() - Date.now();
    return d > 0 && d < 7 * 864e5;
  }).length;
  const devices = act.filter((a) => !a.revoked_at).length;

  const cards = [
    { label: "Ativas", value: active, color: "var(--ok)" },
    { label: "Revogadas", value: revoked, color: "var(--danger)" },
    { label: "Expirando em 7 dias", value: soon, color: "var(--warn)" },
    { label: "Dispositivos ativos", value: devices, color: "var(--accent)" },
  ];

  return (
    <>
      <div className="row between">
        <h1>Dashboard</h1>
        <Link href="/admin/keys/new" className="btn primary">
          + Gerar chaves
        </Link>
      </div>

      <div className="grid-cards mt">
        {cards.map((c) => (
          <div key={c.label} className="card stat">
            <div className="stat-value" style={{ color: c.color }}>
              {c.value}
            </div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {dbError && (
        <div className="card mt" style={{ borderColor: "var(--danger)" }}>
          <h2 style={{ color: "var(--danger)" }}>Erro ao acessar o banco</h2>
          <p className="mono" style={{ fontSize: 12 }}>{dbError}</p>
          <p className="muted">Confira se SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY estão corretas na Vercel e se as tabelas foram criadas no Supabase (schema.sql).</p>
        </div>
      )}

      <div className="card mt">
        <h2>Como funciona</h2>
        <p className="muted">
          Gere chaves em <strong>Gerar chaves</strong>, revogue/renove em <strong>Chaves</strong> e acompanhe tudo
          em <strong>Auditoria</strong>. As chaves têm o formato{" "}
          <span className="mono">MANEGER-XXXXX-XXXXX-XXXXX</span> e são verificáveis offline pela extensão.
        </p>
      </div>
    </>
  );
}
