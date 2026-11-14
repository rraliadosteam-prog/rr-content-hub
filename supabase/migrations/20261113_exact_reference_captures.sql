-- Exact reference captures: keep the original URL and the honest capture state.
-- Public provider thumbnails are persisted only when they are exact for the
-- original reference. Private/social/generic references stay pending until an
-- authorized browser capture is available; no generated placeholder is stored.

create table if not exists public.rr_hub_reference_captures (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.rr_hub_ideas(id) on delete cascade,
  source_url text not null,
  source_kind text not null,
  status text not null check (status in ('ready', 'persisted', 'requires_authorized_capture', 'unsupported')),
  capture_method text not null check (capture_method in ('direct_image', 'provider_thumbnail', 'authorized_browser', 'none')),
  image_url text,
  mime_type text,
  asset_id uuid references public.rr_hub_assets(id) on delete set null,
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (idea_id, source_url),
  check (status in ('ready', 'persisted') or image_url is null or capture_method = 'authorized_browser')
);

create index if not exists rr_hub_reference_captures_idea_idx
  on public.rr_hub_reference_captures (idea_id, updated_at desc);

create index if not exists rr_hub_reference_captures_status_idx
  on public.rr_hub_reference_captures (status, updated_at desc);

alter table public.rr_hub_reference_captures enable row level security;
revoke all on public.rr_hub_reference_captures from anon;
grant select on public.rr_hub_reference_captures to authenticated;

drop policy if exists rr_hub_reference_captures_read on public.rr_hub_reference_captures;
create policy rr_hub_reference_captures_read
  on public.rr_hub_reference_captures for select
  using (
    public.rr_hub_is_admin()
    or exists (
      select 1
      from public.rr_hub_ideas i
      join public.rr_hub_access a on a.project_id = i.project_id
      where i.id = rr_hub_reference_captures.idea_id
        and a.user_id = auth.uid()
    )
  );

-- Writes are performed by the protected server operation with service_role.
-- Keeping the table read-only to authenticated clients prevents a caller from
-- claiming that an invented image is an exact capture.
revoke insert, update, delete on public.rr_hub_reference_captures from anon, authenticated;

-- 20261006_hub_audit_log.sql installs this trigger function. The guarded block
-- keeps this migration re-runnable on a database where that migration is not
-- present yet, while still auditing every capture-ledger mutation when it is.
do $$
begin
  if to_regprocedure('public.rr_hub_audit_trigger()') is not null then
    drop trigger if exists rr_hub_audit_reference_captures on public.rr_hub_reference_captures;
    create trigger rr_hub_audit_reference_captures
      after insert or update or delete on public.rr_hub_reference_captures
      for each row execute function public.rr_hub_audit_trigger();
  end if;
end $$;

comment on table public.rr_hub_reference_captures is
  'Per-idea exact-reference ledger. Original URL is preserved; non-public exact images remain pending authorized capture.';
