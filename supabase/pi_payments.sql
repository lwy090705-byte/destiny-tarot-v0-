-- Pi Payments receipt ledger (used by /api/pi/approve, /api/pi/complete, /api/pi/cancel).
--
-- One row per Pi payment identifier. The primary key makes entitlement delivery
-- idempotent: a completed payment is never granted twice, even if the SDK calls
-- the complete endpoint again.
--
-- Access: service role only (the API routes). anon/authenticated have no access.

create table if not exists public.pi_payments (
  identifier text primary key,
  pi_uid text not null,
  nickname text,
  product_id text not null,
  kind text not null,
  amount numeric(18, 8) not null default 0,
  txid text,
  status text not null default 'approved',
  network text,
  error text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

comment on table public.pi_payments is 'Pi Platform payment receipts; server-side idempotency for premium/points/donation delivery.';
comment on column public.pi_payments.status is 'approved | completed | grant_failed | needs_review | cancelled';
comment on column public.pi_payments.kind is 'premium | points | donation';

create index if not exists pi_payments_pi_uid_created_idx
  on public.pi_payments (pi_uid, created_at desc);

create index if not exists pi_payments_status_idx
  on public.pi_payments (status);

alter table public.pi_payments enable row level security;

-- No RLS policies on purpose: only the service role may read/write this table.
revoke all on public.pi_payments from anon, authenticated;
grant all on public.pi_payments to service_role;
