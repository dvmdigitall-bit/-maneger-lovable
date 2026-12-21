# Publicar o painel online (para a extensão acessar de qualquer lugar)

O erro `Sem conexao com o servidor de licencas (http://localhost:3000)` acontece porque o painel
está rodando só na sua máquina. Para ficar "sempre lá", publique o painel num host público.

> O Supabase guarda o **banco** (chaves, dispositivos, eventos). Ele **não** roda o painel Next.js.
> O painel precisa de um host de aplicação (Vercel, Netlify, Render...). A Vercel é a mais fácil e grátis.

## Opção A — Vercel (recomendado, 5 min)

1. Crie uma conta em https://vercel.com (pode entrar com GitHub).
2. Suba a pasta `license-admin-lovable` para um repositório no GitHub
   (ou use `npx vercel` direto da pasta, se tiver o CLI).
3. Na Vercel: **Add New → Project → importe o repositório**.
4. Em **Environment Variables**, adicione as mesmas do `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
5. Clique **Deploy**. A Vercel te dá uma URL tipo `https://maneger-lovable.vercel.app`.
6. Abra essa URL no navegador → login com `ADMIN_PASSWORD` → gere as chaves.

## Conectar a extensão à URL publicada

Edite `lv-core.js` (linha com `var API_BASE`):

```js
var API_BASE = "https://maneger-lovable.vercel.app"; // sua URL da Vercel
```

Depois recarregue a extensão em `chrome://extensions`.

## Opção B — testar sem publicar

Se quiser só testar agora: mantenha `npm run dev` rodando em `localhost:3000` e use a chave
`MANEGER-...` com a URL `http://localhost:3000` no `lv-core.js`.

## Por que não só "colocar no Supabase"?

O Supabase oferece **Edge Functions** (código rodando na nuvem), mas o painel aqui é uma
aplicação Next.js completa (telas, login, geração de chaves). Publicar na Vercel é o caminho
mais simples; a alternativa seria reescrever a lógica como Edge Functions do Supabase.
