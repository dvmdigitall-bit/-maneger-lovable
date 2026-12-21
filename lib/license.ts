import crypto from "crypto";

/**
 * Formato da chave: MANEGER-XXXXX-XXXXX-XXXXX
 * 15 caracteres alfanumericos (Crockford base32: sem I, L, O, U para evitar ambiguidade)
 * A validacao real e ONLINE: o banco guarda apenas sha256(chave) e o payload fica em `licenses`.
 */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"; // 31 chars legiveis
const PREFIX = "MANEGER";

function block(n = 5): string {
  let out = "";
  const bytes = crypto.randomBytes(n);
  for (let i = 0; i < n; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export interface KeyPayload {
  id: string;
  plan: string;
  exp: number | null;
  iat: number;
  m: number;
}

/** Gera a chave curta: MANEGER-XXXXX-XXXXX-XXXXX */
export function buildKey(): string {
  return `${PREFIX}-${block()}-${block()}-${block()}`;
}

export const KEY_REGEX = /^MANEGER-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}$/;

/** Normaliza para maiusculas e valida o formato. Retorna a chave normalizada ou null. */
export function parseKey(key: string): string | null {
  const k = (key || "").trim().toUpperCase();
  return KEY_REGEX.test(k) ? k : null;
}

export function sha256Hex(s: string): string {
  return crypto.createHash("sha256").update(s).digest("hex");
}

export function randomId(prefix = "lic"): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}
