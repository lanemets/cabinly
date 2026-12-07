begin;

create extension if not exists btree_gist;
set local search_path = pg_catalog, public, extensions;

create schema if not exists cabinly;
revoke all on schema cabinly from public;

create table cabinly.stays (
  id uuid primary key,
  property_id text not null,
  check_in date not null,
  check_out date not null,
  guest_email text,
  quote jsonb,
  hold_until timestamptz,
  status text not null check (status in ('held', 'confirmed', 'blocked', 'released')),
  created_at timestamptz not null default now(),
  check (check_out > check_in),
  check (status <> 'held' or (guest_email is not null and quote is not null and hold_until is not null)),
  exclude using gist (
    property_id with =,
    daterange(check_in, check_out, '[)') with &&
  ) where (status in ('held', 'confirmed', 'blocked'))
);

create table cabinly.invoice_jobs (
  stay_id uuid primary key references cabinly.stays (id),
  provider_environment text not null check (provider_environment in ('sandbox', 'live')),
  customer_id text,
  order_id text,
  invoice_id text unique,
  published_at timestamptz,
  payment_verified_at timestamptz,
  finished_at timestamptz,
  lease_token uuid,
  lease_until timestamptz,
  attempts integer not null default 0,
  run_after timestamptz not null default now(),
  needs_review boolean not null default false
);

create index invoice_jobs_ready on cabinly.invoice_jobs (run_after)
  where finished_at is null and not needs_review;

alter table cabinly.stays enable row level security;
alter table cabinly.invoice_jobs enable row level security;

commit;
