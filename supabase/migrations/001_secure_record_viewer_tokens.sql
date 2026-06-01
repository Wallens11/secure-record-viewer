-- Secure Record Viewer token registry
-- Allows server-side token issuance and revocation

create table if not exists secure_record_viewer_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    text not null,
  app_id     text not null,
  label      text,
  revoked    boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

-- RLS: only service role can read/write (no client access to token registry)
alter table secure_record_viewer_tokens enable row level security;

-- No public policies — service role bypasses RLS
-- Tokens are validated server-side only
