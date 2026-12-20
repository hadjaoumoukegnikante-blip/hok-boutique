-- =====================================================================
-- H.O.K Boutique · 12 · Banderole d'annonces
-- Messages courts (promotions, livraison, nouveautés) affichés sous le menu
-- de la boutique. Gérés depuis Admin › Promotions. Plusieurs messages
-- actifs défilent l'un après l'autre. Dates de début et de fin facultatives.
-- =====================================================================

create table if not exists public.announcements (
  id         uuid primary key default gen_random_uuid(),
  message    text not null check (char_length(btrim(message)) between 1 and 140),
  link       text,
  tone       text not null default 'brun' check (tone in ('brun', 'bordeaux', 'beige')),
  starts_on  date,
  ends_on    date,
  position   int not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

alter table public.announcements enable row level security;
drop policy if exists "public lit les annonces" on public.announcements;
create policy "public lit les annonces" on public.announcements for select using (active or public.is_staff());
drop policy if exists "gestion annonces" on public.announcements;
create policy "gestion annonces" on public.announcements for all
  using (public.has_role('{admin,superviseur}')) with check (public.has_role('{admin,superviseur}'));

grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
grant select, insert, update, delete on public.announcements to service_role;
