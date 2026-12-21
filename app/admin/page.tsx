import Link from "next/link";
import { adminDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const db = adminDb();
  const [{ data: licenses }, { data: activations }] = await Promise.all([
    db.from("licenses").select("id,status,plan,expires_at"),
    db.from("activations").select("id,revoked_at"),
  ]);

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

      <div className="card mt">
        <h2>Como funciona</h2>
        <p className="muted">
          Gere chaves em <strong>Gerar chaves</strong>, revogue/renove em <strong>Chaves</strong> e acompanhe tudo
          em <strong>Auditoria</strong>. As chaves têm o formato{" "}
          <span className="mono">LNO-k1-payload-assinatura</span> e são verificáveis offline pela extensão.
        </p>
      </div>
    </>
  );
}
