import Link from "next/link";
import { adminDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function EventsPage({ searchParams }: { searchParams: { type?: string } }) {
  let q = adminDb().from("events").select("*").order("ts", { ascending: false }).limit(300);
  if (searchParams.type) q = q.eq("type", searchParams.type);
  const { data } = await q;
  const rows = data || [];

  const types = ["generated", "activated", "heartbeat", "revoked", "renewed", "transfer"];

  return (
    <>
      <h1>Auditoria</h1>
      <div className="row mt" style={{ gap: 8, flexWrap: "wrap" }}>
        <Link className="chip" href="/admin/events">Todos</Link>
        {types.map((t) => (
          <Link key={t} className="chip" href={`/admin/events?type=${t}`}>
            {t}
          </Link>
        ))}
      </div>

      <div className="card mt" style={{ padding: 0, overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Tipo</th>
              <th>Licença</th>
              <th>Payload</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="muted" style={{ padding: 20 }}>Sem eventos.</td>
              </tr>
            )}
            {rows.map((e) => (
              <tr key={e.id}>
                <td>{new Date(e.ts).toLocaleString("pt-BR")}</td>
                <td>{e.type}</td>
                <td>
                  {e.license_id ? (
                    <Link className="mono" style={{ color: "var(--accent)" }} href={`/admin/keys/${e.license_id}`}>
                      {e.license_id}
                    </Link>
                  ) : "—"}
                </td>
                <td className="mono muted" style={{ fontSize: 11 }}>{JSON.stringify(e.payload)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
