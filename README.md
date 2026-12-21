# MANEGER LOVABLE · Lovable ∞

Web admin para gerar, validar, revogar e renovar as chaves de licença da extensão.
Stack: **Next.js 14 (App Router) + TypeScript + Supabase (Postgres)**.

## Como funciona

- As chaves têm o formato **`LNO-<kid>-<payload_b64url>-<sig_b64url>`**.
- O `payload` é um JSON `{ id, plan, exp, iat, m }` assinado com **Ed25519**.
- A extensão embute a **chave pública** e verifica a assinatura **offline**; o servidor
  (rotas `/v1/activate` e `/v1/heartbeat`) confirma HWID, revogação e expiração.
- O banco guarda apenas o **hash** da chave (`key_hash`) — a chave em texto é mostrada
  **uma única vez**, na tela de geração.

## Rodar localmente

```bash
npm install
# copie .env.example para .env.local e preencha
npm run dev
# http://localhost:3000  → login com ADMIN_PASSWORD
```

## Supabase

1. Rode `supabase/schema.sql` no **SQL Editor** do seu projeto.
2. Confirme que a linha `k1` foi criada em `signing_keys` com a chave pública
   `MCowBQYDK2VwAyEAXAWAnPqWmRxWxtAdtYU+yqUeVQ09HUwbMwYUljDUHG8=`.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | secret key (só no servidor) |
| `LICENSE_KID` | id da chave de assinatura (ex. `k1`) |
| `LICENSE_PRIVATE_KEY` | PEM PKCS8 da chave privada Ed25519 |
| `ADMIN_PASSWORD` | senha do painel |
| `ADMIN_SESSION_SECRET` | segredo do cookie de sessão |

## API

**Admin** (cookie de sessão): `GET/POST /api/v1/keys`, `GET /api/v1/keys/:id`,
`POST /api/v1/keys/:id/{revoke,renew,transfer}`, `GET /api/v1/keys/:id/devices`.

**Cliente** (extensão): `POST /api/v1/activate` `{key,hwid}`, `POST /api/v1/heartbeat`
`{license_id,hwid}`, `GET /api/v1/revocations?since=`.

## Integração na extensão (lv-core.js)

```js
const PUBLIC_KEY = "MCowBQYDK2VwAyEAXAWAnPqWmRxWxtAdtYU+yqUeVQ09HUwbMwYUljDUHG8=";
// 1. verificar assinatura offline com @noble/ed25519 (publicKey base64 DER → raw)
// 2. POST /v1/activate { key, hwid }
// 3. heartbeat a cada 5 min → se revoked, forceLogout
```

## Deploy

Vercel (ou qualquer host Node). Configure as mesmas variáveis de ambiente e
troque `ADMIN_PASSWORD` / `ADMIN_SESSION_SECRET` antes de produção.
