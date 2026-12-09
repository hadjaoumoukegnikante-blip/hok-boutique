-- =====================================================================
-- H.O.K Boutique · 9 · Accueil administrable et rupture de stock
-- - Photos éditoriales de l'accueil (carrousel) gérées depuis l'admin
-- - Photo de couverture par univers (Studio, Jewelry, Home)
-- - Statut « Rupture de stock » indépendant du type de produit
-- Les photos vont dans le bucket product-images, dossier site/.
-- =====================================================================

-- ---------- Photos éditoriales ----------
create table if not exists public.home_slides (
  id         uuid primary key default gen_random_uuid(),
  path       text not null,
  title      text,
  subtitle   text,
  link       text,
  position   int not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.home_slides enable row level security;
drop policy if exists "public lit les photos d'accueil" on public.home_slides;
create policy "public lit les photos d'accueil" on public.home_slides for select using (active or public.is_staff());
drop policy if exists "gestion photos d'accueil" on public.home_slides;
create policy "gestion photos d'accueil" on public.home_slides for all
  using (public.has_role('{admin,superviseur}')) with check (public.has_role('{admin,superviseur}'));
grant select on public.home_slides to anon, authenticated;
grant insert, update, delete on public.home_slides to authenticated;
grant select, insert, update, delete on public.home_slides to service_role;

-- ---------- Couverture des univers ----------
alter table public.univers add column if not exists cover_path text;

-- ---------- Rupture de stock ----------
alter table public.products add column if not exists out_of_stock boolean not null default false;

create or replace function public.available_qty(p public.products) returns int
language sql stable security definer set search_path = public as $$
  select case
    when not p.active or p.status = 'indisponible' or p.out_of_stock then 0
    when p.status = 'sur_commande' and p.fabric_material_id is not null then
      coalesce((select floor((m.quantity - m.reserved) / p.fabric_meters)::int from materials m where m.id = p.fabric_material_id), 0)
    when p.status in ('sur_commande', 'precommande') then 99
    else greatest(p.stock - p.reserved, 0)
  end
$$;

create or replace view public.catalogue with (security_invoker = true) as
select p.id, p.ref, p.slug, p.name, p.description, p.price, p.price_pending, p.univers,
       s.slug as subcategory, p.status, p.making_days, p.delivery_days, p.is_new, p.variants,
       p.fabric_material_id, p.fabric_meters, p.fabric_color, p.fabric_hex, p.fabric_pattern,
       public.available_qty(p) as available, p.stock, p.created_at,
       coalesce((select jsonb_agg(i.path order by i.position) from product_images i where i.product_id = p.id), '[]'::jsonb) as images,
       p.out_of_stock
from products p
left join subcategories s on s.id = p.subcategory_id
where p.active;
grant select on public.catalogue to anon, authenticated, service_role;

-- Garde-fou : aucune commande possible sur un article en rupture
create or replace function public.block_out_of_stock() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  select name into v_name from products where id = new.product_id and out_of_stock;
  if found then raise exception '« % » est en rupture de stock.', v_name using errcode = 'P0001'; end if;
  return new;
end $$;
revoke execute on function public.block_out_of_stock() from public, anon, authenticated;
drop trigger if exists order_lines_out_of_stock on public.order_lines;
create trigger order_lines_out_of_stock before insert on public.order_lines
  for each row execute function public.block_out_of_stock();
