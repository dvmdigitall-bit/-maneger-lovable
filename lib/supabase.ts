import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _admin: SupabaseClient | null = null;

/** Cliente com service_role — SOMENTE no servidor (rotas API / server components). */
export function adminDb(): SupabaseClient {
  if (_admin) return _admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!url || !key) throw new Error("Supabase admin env ausente");
  _admin = createClient(url, key, { auth: { persistSession: false } });
  return _admin;
}
