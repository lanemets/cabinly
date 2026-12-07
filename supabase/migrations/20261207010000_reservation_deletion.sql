begin;

create table cabinly.invoice_void_jobs (
  stay_id uuid primary key,
  invoice_id text,
  provider_environment text check (provider_environment in ('sandbox', 'live')),
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  outcome text check (outcome in ('simulated', 'no_invoice'))
);

create index invoice_void_jobs_pending on cabinly.invoice_void_jobs (created_at, stay_id)
  where processed_at is null;

alter table cabinly.invoice_void_jobs enable row level security;

create function cabinly.prevent_deleted_stay_replay() returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.id::text, 0));
  if exists (select 1 from cabinly.invoice_void_jobs where stay_id = new.id) then
    return null;
  end if;
  return new;
end;
$$;

create trigger prevent_deleted_stay_replay
before insert on cabinly.stays
for each row execute function cabinly.prevent_deleted_stay_replay();

commit;
