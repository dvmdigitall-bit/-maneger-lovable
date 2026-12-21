import Link from "next/link";
import { notFound } from "next/navigation";
import { adminDb } from "@/lib/supabase";
import KeyActions from "./KeyActions";

export const dynamic = "force-dynamic";

export default async function KeyDetailPage({ params }: { params: { id: string } }) {
  const db = adminDb();
  const { data: license } = await db.from("licenses").select("*").eq("id", params.id).single();
  if (!license) notFound();

  const [{ data: devices }, { data: events }] = await Promise.all([
    db.from("activations").select("*").eq("license_id", params.id).order("last_seen", { ascending: false }),
    db.from("events").select("*").eq("license_id", params.id).order("ts", { ascending: false }).limit(50),
  ]);

  return (
    <>
      <div className="row" style={{ gap: 10 }}>
        <Link href="/admin/keys" className="muted">
          ← Chaves
        </Link>
      </div>
      <h1 className="mono">{license.id}</h1>

      <div className="grid-cards">
        <div className="card stat">
          <div className="stat-value" style={{ fontSize: 18 }}>{license.status}</div>
          <div className="stat-label">Status</div>
        </div>
        <div className="card stat">
          <div className="stat-value" style={{ fontSize: 18 }}>{license.plan}</div>
          <div className="stat-label">Plano</div>
        </div>
        <div className="card stat">
          <div className="stat-value" style={{ fontSize: 18 }}>
            {license.expires_at ? new Date(license.expires_at).toLocaleDateString("pt-BR") : "vitalícia"}
          </div>
          <div className="stat-label">Expira</div>
        </div>
        <div className="card stat">
          <div className="stat-value" style={{ fontSize: 18 }}>{license.max_devices}</div>
          <div className="stat-label">Máx. dispositivos</div>
        </div>
      </div>

      {license.customer_name && (
        <p className="muted mt">
          Cliente: <strong>{license.customer_name}</strong> {license.customer_contact ? `· ${license.customer_contact}` : ""}
        </p>
      )}

      <KeyActions id={license.id} status={license.status} />

      <div className="card mt">
        <h2>Dispositivos ({(devices || []).filter((d) => !d.revoked_at).length})</h2>
        <table>
          <thead>
            <tr>
              <th>HWID (hash)</th>
              <th>Nome</th>
              <th>Último acesso</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(devices || []).length === 0 && (
              <tr>
                <td colSpan={4} className="muted">Nenhum dispositivo vinculado.</td>
              </tr>
            )}
            {(devices || []).map((d) => (
              <tr key={d.id}>
                <td className="mono">{String(d.hwid_hash).slice(0, 16)}…</td>
                <td>{d.device_name || "—"}</td>
                <td>{new Date(d.last_seen).toLocaleString("pt-BR")}</td>
                <td>{d.revoked_at ? "desvinculado" : "ativo"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card mt">
        <h2>Eventos</h2>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Tipo</th>
              <th>Payload</th>
            </tr>
          </thead>
          <tbody>
            {(events || []).length === 0 && (
              <tr>
                <td colSpan={3} className="muted">Sem eventos.</td>
              </tr>
            )}
            {(events || []).map((e) => (
              <tr key={e.id}>
                <td>{new Date(e.ts).toLocaleString("pt-BR")}</td>
                <td>{e.type}</td>
                <td className="mono muted" style={{ fontSize: 11 }}>
                  {JSON.stringify(e.payload)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
