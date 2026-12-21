import Link from "next/link";
import { adminDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function badge(status: string) {
  const map: Record<string, string> = {
    active: "var(--ok)",
    revoked: "var(--danger)",
    expired: "var(--warn)",
  };
  return <span style={{ color: map[status] || "var(--sub)", fontWeight: 700 }}>{status}</span>;
}

export default async function KeysPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  let query = adminDb()
    .from("licenses")
    .select("id,plan,status,expires_at,max_devices,customer_name,created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (searchParams.status) query = query.eq("status", searchParams.status);
  const { data: keys } = await query;
  const rows = keys || [];

  return (
    <>
      <div className="row between">
        <h1>Chaves</h1>
        <Link href="/admin/keys/new" className="btn primary">
          + Gerar chaves
        </Link>
      </div>

      <div className="row mt" style={{ gap: 8 }}>
        <Link className="chip" href="/admin/keys">
          Todas
        </Link>
        <Link className="chip" href="/admin/keys?status=active">
          Ativas
        </Link>
        <Link className="chip" href="/admin/keys?status=revoked">
          Revogadas
        </Link>
      </div>

      <div className="card mt" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Licença</th>
              <th>Plano</th>
              <th>Status</th>
              <th>Cliente</th>
              <th>Expira</th>
              <th>Devices</th>
              <th>Criada</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="muted" style={{ padding: 20 }}>
                  Nenhuma chave ainda.
                </td>
              </tr>
            )}
            {rows.map((k) => (
              <tr key={k.id}>
                <td>
                  <Link href={`/admin/keys/${k.id}`} className="mono" style={{ color: "var(--accent)" }}>
                    {k.id}
                  </Link>
                </td>
                <td>{k.plan}</td>
                <td>{badge(k.status)}</td>
                <td>{k.customer_name || "—"}</td>
                <td>{k.expires_at ? new Date(k.expires_at).toLocaleDateString("pt-BR") : "vitalícia"}</td>
                <td>{k.max_devices}</td>
                <td>{new Date(k.created_at).toLocaleDateString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
