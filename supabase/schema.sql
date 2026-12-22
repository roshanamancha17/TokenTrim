create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id text not null,
  monthly_savings numeric,
  wants_call boolean default false
);
alter table leads enable row level security; -- no policies: only the service key can read/write
