"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function KeyActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [renewDate, setRenewDate] = useState("");

  async function run(action: "revoke" | "transfer" | "renew", body?: object) {
    if (action === "revoke" && !confirm("Revogar esta licença? Ela para de funcionar.")) return;
    if (action === "transfer" && !confirm("Desvincular todos os dispositivos desta licença?")) return;
    setBusy(action);
    await fetch(`/api/v1/keys/${id}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {}),
    });
    setBusy("");
    router.refresh();
  }

  return (
    <div className="card mt">
      <h2>Ações</h2>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button className="btn danger" disabled={!!busy || status === "revoked"} onClick={() => run("revoke")}>
          {busy === "revoke" ? "..." : "Revogar"}
        </button>
        <button className="btn" disabled={!!busy} onClick={() => run("transfer")}>
          {busy === "transfer" ? "..." : "Desvincular dispositivos"}
        </button>
      </div>
      <div className="row mt" style={{ gap: 8 }}>
        <input
          type="date"
          value={renewDate}
          onChange={(e) => setRenewDate(e.target.value)}
          style={{ maxWidth: 180 }}
        />
        <button
          className="btn"
          disabled={!!busy || !renewDate}
          onClick={() => run("renew", { expires_at: new Date(renewDate).toISOString() })}
        >
          {busy === "renew" ? "..." : "Renovar / reativar"}
        </button>
      </div>
    </div>
  );
}
