"use client";

import { useState } from "react";

interface GenKey {
  license_id: string;
  key: string;
}

export default function NewKeysPage() {
  const [plan, setPlan] = useState("pro");
  const [expiresAt, setExpiresAt] = useState("");
  const [maxDevices, setMaxDevices] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generated, setGenerated] = useState<GenKey[]>([]);

  function quickExpiry(days: number) {
    const d = new Date(Date.now() + days * 864e5);
    setExpiresAt(d.toISOString().slice(0, 10));
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setGenerated([]);
    const res = await fetch("/api/v1/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        plan,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
        max_devices: Number(maxDevices),
        quantity: Number(quantity),
        customer_name: customerName || null,
        customer_contact: customerContact || null,
      }),
    });
    setLoading(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Erro ao gerar");
      return;
    }
    setGenerated(data.keys || []);
  }

  function copyAll() {
    navigator.clipboard.writeText(generated.map((g) => g.key).join("\n"));
  }

  function exportCsv() {
    const csv = "license_id,key\n" + generated.map((g) => `${g.license_id},${g.key}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chaves.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <h1>Gerar chaves</h1>

      <div className="row mt" style={{ alignItems: "flex-start", gap: 24 }}>
        <form className="card" style={{ flex: "1 1 380px", maxWidth: 460 }} onSubmit={generate}>
          <div className="field">
            <label>Plano</label>
            <select value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option value="pro">pro</option>
              <option value="skills">skills</option>
              <option value="trial10">trial10 (10 min)</option>
              <option value="trial20">trial20 (20 min)</option>
              <option value="reseller">reseller</option>
              <option value="lifetime">lifetime (vitalícia)</option>
            </select>
          </div>

          <div className="field">
            <label>Expira em (deixe vazio = vitalícia)</label>
            <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            <div className="row" style={{ marginTop: 8, gap: 6 }}>
              {[7, 30, 90, 365].map((d) => (
                <button type="button" key={d} className="chip" onClick={() => quickExpiry(d)}>
                  {d}d
                </button>
              ))}
              <button type="button" className="chip" onClick={() => setExpiresAt("")}>
                limpar
              </button>
            </div>
          </div>

          <div className="row" style={{ gap: 12 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>Máx. dispositivos</label>
              <input
                type="number"
                min={1}
                value={maxDevices}
                onChange={(e) => setMaxDevices(Number(e.target.value))}
              />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Quantidade</label>
              <input
                type="number"
                min={1}
                max={500}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="field">
            <label>Cliente (opcional)</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nome" />
          </div>
          <div className="field">
            <label>Contato (opcional)</label>
            <input
              value={customerContact}
              onChange={(e) => setCustomerContact(e.target.value)}
              placeholder="WhatsApp / e-mail"
            />
          </div>

          <button className="btn primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Gerando..." : `Gerar ${quantity} chave(s)`}
          </button>
          {error && <div className="error">{error}</div>}
        </form>

        <div className="card" style={{ flex: "1 1 380px" }}>
          <div className="row between">
            <h2 style={{ margin: 0 }}>Chaves geradas</h2>
            {generated.length > 0 && (
              <div className="row" style={{ gap: 6 }}>
                <button className="chip" onClick={copyAll}>
                  copiar todas
                </button>
                <button className="chip" onClick={exportCsv}>
                  CSV
                </button>
              </div>
            )}
          </div>

          {generated.length === 0 ? (
            <p className="muted">As chaves aparecem aqui depois de gerar. Guarde-as — não é possível recuperá-las depois.</p>
          ) : (
            <>
              <p className="muted" style={{ fontSize: 12 }}>
                ⚠ Copie agora. Por segurança, só guardamos o hash da chave no banco.
              </p>
              {generated.map((g) => (
                <div key={g.license_id} style={{ marginBottom: 10 }}>
                  <div className="muted" style={{ fontSize: 11 }}>
                    {g.license_id}
                  </div>
                  <div className="keybox mono">{g.key}</div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
