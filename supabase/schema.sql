-- ============================================================
-- Schema do sistema de licenciamento (license-admin-lovable)
-- Rode no SQL Editor do Supabase.
-- ============================================================

create table if not exists signing_keys (
  kid             text primary key,
  alg             text not null default 'Ed25519',
  public_key      text not null,               -- base64 DER SPKI
  private_key_ref text not null,               -- onde a privada vive (env/vault)
  active          boolean not null default true,
  created_at      timestamptz default now()
);

create table if not exists licenses (
  id               text primary key,          -- lic_xxx (aparece no payload)
  key_hash         text unique not null,       -- sha256(chave) — nunca guardar a chave crua
  plan             text not null,              -- pro | skills | trial10 | trial20 | reseller | lifetime
  status           text not null default 'active',  -- active | revoked | expired
  expires_at       timestamptz,
  max_devices      int not null default 1,
  customer_name    text,
  customer_contact text,
  created_by       text,
  created_at       timestamptz default now(),
  revoked_at       timestamptz,
  metadata         jsonb default '{}'::jsonb
);
create index if not exists licenses_status_idx on licenses(status);
create index if not exists licenses_created_idx on licenses(created_at desc);

create table if not exists activations (
  id           bigserial primary key,
  license_id   text references licenses(id) on delete cascade,
  hwid_hash    text not null,
  device_name  text,
  ip           text,
  user_agent   text,
  activated_at timestamptz default now(),
  last_seen    timestamptz default now(),
  revoked_at   timestamptz,
  unique (license_id, hwid_hash)
);
create index if not exists activations_license_idx on activations(license_id);

create table if not exists events (
  id         bigserial primary key,
  license_id text,
  type       text not null,                   -- generated|activated|heartbeat|revoked|renewed|transfer
  payload    jsonb,
  ip         text,
  ts         timestamptz default now()
);
create index if not exists events_license_idx on events(license_id);
create index if not exists events_ts_idx on events(ts desc);

-- RLS: nenhuma tabela exposta ao anon. A API usa a secret key (bypassa RLS).
alter table signing_keys enable row level security;
alter table licenses     enable row level security;
alter table activations  enable row level security;
alter table events       enable row level security;

-- Seed da chave de assinatura pública
insert into signing_keys (kid, alg, public_key, private_key_ref, active)
values ('k1', 'Ed25519', 'MCowBQYDK2VwAyEAXAWAnPqWmRxWxtAdtYU+yqUeVQ09HUwbMwYUljDUHG8=', 'env:LICENSE_PRIVATE_KEY', true)
on conflict (kid) do nothing;
