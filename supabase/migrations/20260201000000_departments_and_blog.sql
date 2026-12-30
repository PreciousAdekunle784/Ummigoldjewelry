-- Departments, product specifications, gold purities, diamond carat, blog and the owner's policies.
-- Adds to the existing shop: no table, order, customer or picture is removed. Run it once.

-- ─────────────────────────── Gold purities ──────────────────────────
-- The one list of purities the shop sells. Karat (K) is gold purity; diamond weight is products.diamond_carat (ct).

create table public.gold_purities (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{1,2}K$'),
  fineness text not null check (fineness ~ '^[0-9]{3}$'),
  is_active boolean not null default true,
  position int not null default 0
);
insert into public.gold_purities (code, fineness, position) values ('18K', '750', 1), ('21K', '875', 2), ('22K', '916', 3), ('24K', '999', 4);

-- ─────────────────────── Departments and categories ─────────────────
-- A category without a parent is a department (Jewellery, Bags). Its spec_keys decide which specifications its products have.

alter table public.collections
  add column parent_id uuid references public.collections on delete restrict,
  add column spec_keys text[] not null default '{}',
  add column size_guide boolean not null default false;
create index on public.collections (parent_id);

create function public.check_category() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.kind = 'edit' then
    new.parent_id := null; new.spec_keys := '{}'; new.size_guide := false;
  elsif new.parent_id is not null then
    if new.parent_id = new.id
      or not exists (select 1 from public.collections where id = new.parent_id and kind = 'category' and parent_id is null)
      or exists (select 1 from public.collections where parent_id = new.id) then
      raise exception 'CATEGORY_DEPTH';
    end if;
    new.spec_keys := '{}';
  end if;
  return new;
end $$;
create trigger check_category before insert or update on public.collections for each row execute function public.check_category();

create table public.spec_fields (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z][a-z0-9_]*$'),
  label text not null,
  type text not null default 'text' check (type in ('text', 'number', 'choice', 'purity')),
  unit text not null default '',
  options text not null default '', -- one per line, for type "choice"
  hint text not null default '',
  is_filter boolean not null default false,
  is_highlight boolean not null default false, -- shown at the top of the product page
  is_system boolean not null default false,    -- stored in its own product column; cannot be deleted
  position int not null default 0
);
-- the owner only types a label; the key is made from it once and never changes, so saved values keep their meaning
create function public.set_spec_key() returns trigger
language plpgsql set search_path = '' as $$
declare v_base text; n int := 1;
begin
  if tg_op = 'DELETE' then
    if old.is_system then raise exception 'SYSTEM_FIELD'; end if;
    return old;
  end if;
  if tg_op = 'UPDATE' then
    new.key := old.key; new.is_system := old.is_system;
    if old.is_system then new.type := old.type; end if;
    return new;
  end if;
  if new.key is null then
    v_base := 'f_' || coalesce(nullif(trim(both '_' from regexp_replace(lower(new.label), '[^a-z0-9]+', '_', 'g')), ''), 'field');
    new.key := v_base;
    while exists (select 1 from public.spec_fields where key = new.key) loop n := n + 1; new.key := v_base || '_' || n; end loop;
  end if;
  return new;
end $$;
create trigger set_spec_key before insert or update or delete on public.spec_fields for each row execute function public.set_spec_key();

insert into public.spec_fields (key, label, type, unit, options, hint, is_filter, is_highlight, is_system, position) values
('purity', 'Gold purity', 'purity', '', '', 'How pure the gold is, in karats (K). Leave empty if the product is not gold.', true, true, true, 1),
('material', 'Material', 'text', '', '', 'Shown under the product name, for example Yellow gold or Calf leather', true, true, true, 2),
('diamond_carat', 'Diamond weight', 'number', 'ct', '', 'Total diamond weight in carats (ct). This is not the gold purity.', true, true, true, 3),
('weight_grams', 'Weight', 'number', 'g', '', '', false, true, true, 4),
('hallmark', 'Hallmark', 'text', '', '', 'Any mark stamped on the piece besides its fineness', false, false, false, 5),
('colour', 'Colour', 'text', '', '', '', true, true, false, 10),
('dimensions', 'Dimensions', 'text', '', '', 'For example 28 × 20 × 12 cm', false, true, false, 11),
('hardware', 'Hardware', 'text', '', '', '', false, false, false, 12),
('brand', 'Brand', 'text', '', '', '', true, true, false, 20),
('movement', 'Movement', 'choice', '', E'Automatic\nManual winding\nQuartz', '', true, true, false, 21),
('case_material', 'Case material', 'text', '', '', '', true, false, false, 22),
('strap_material', 'Strap material', 'text', '', '', '', true, false, false, 23),
('case_size', 'Case size', 'number', 'mm', '', '', false, true, false, 24);

insert into public.collections (slug, name, description, kind, image_path, is_featured, position, spec_keys) values
('jewellery', 'Jewellery', 'Gold and diamonds, made to be worn every day and handed down.', 'category', '/samples/story-3.webp', false, 1, '{purity,material,diamond_carat,weight_grams,hallmark}'),
('bags', 'Bags', 'Shapes that hold a life together, chosen the way we choose gold.', 'category', '/samples/bag-1.webp', true, 2, '{material,colour,dimensions,hardware}'),
('watches', 'Wristwatches', 'Time, worn as carefully as a bracelet.', 'category', '/samples/watch-1.webp', true, 3, '{brand,movement,case_material,strap_material,case_size}')
on conflict (slug) do update set kind = 'category', spec_keys = excluded.spec_keys;

do $$ declare j uuid := (select id from public.collections where slug = 'jewellery'); begin
  if exists (select 1 from public.collections where kind = 'category' and slug not in ('jewellery', 'bags', 'watches')) then
    update public.collections set parent_id = j where kind = 'category' and slug not in ('jewellery', 'bags', 'watches');
  else
    insert into public.collections (slug, name, description, kind, parent_id, image_path, is_featured, position) values
    ('rings', 'Rings', 'Bands, signets and solitaires, made to be worn every day.', 'category', j, '/samples/story-1.webp', true, 1),
    ('necklaces', 'Necklaces', 'Chains with weight and pendants with a reason.', 'category', j, '/samples/story-2.webp', true, 2),
    ('bracelets', 'Bracelets', 'Bangles, cuffs and links for one wrist or both.', 'category', j, '/samples/story-3.webp', true, 3),
    ('earrings', 'Earrings', 'From the smallest stud to a full, sculpted hoop.', 'category', j, '/samples/crescent-hoops-2.webp', true, 4)
    on conflict (slug) do nothing;
  end if;
end $$;
update public.collections set size_guide = true where slug = 'rings';
insert into public.collections (slug, name, description, kind, parent_id, image_path, position)
select v.slug, v.name, v.description, 'category', d.id, v.image, v.position from (values
  ('handbags', 'Handbags', 'Top handles, shoulder straps and room for the day.', 'bags', '/samples/bag-2.webp', 1),
  ('womens-watches', 'Women’s watches', 'Finer cases and slimmer straps.', 'watches', '/samples/watch-2.webp', 1),
  ('mens-watches', 'Men’s watches', 'Clear dials with some weight on the wrist.', 'watches', '/samples/watch-3.webp', 2)
) v(slug, name, description, parent, image, position) join public.collections d on d.slug = v.parent
on conflict (slug) do nothing;

-- ───────────────────────── Product specifications ───────────────────

alter table public.products
  add column department_id uuid references public.collections on delete restrict,
  add column purity text references public.gold_purities (code) on update cascade on delete restrict,
  add column diamond_carat numeric(7,3) check (diamond_carat > 0),
  add column attributes jsonb not null default '{}' check (jsonb_typeof(attributes) = 'object');
create index on public.products (department_id);
alter table public.product_variants
  add column purity text references public.gold_purities (code) on update cascade on delete restrict; -- null: the product's purity
alter table public.product_variants drop constraint product_variants_product_id_size_color_material_key;
alter table public.product_variants add constraint product_variants_options_key unique nulls not distinct (product_id, purity, size, color, material);

update public.products set department_id = (select id from public.collections where slug = 'jewellery');
-- 14K is not sold: anything recorded as 14K is hidden (not deleted) until the owner has looked at it
update public.products p set status = 'draft' where status = 'active' and (fineness in ('583', '585') or metal ~* '\m14\s*(k|kt|ct|carat|karat)\M'
  or exists (select 1 from public.product_variants v where v.product_id = p.id and v.material ~* '\m14\s*(k|kt|ct|carat|karat)\M'));
-- "18k yellow gold" with fineness 750 becomes purity 18K and material "Yellow gold"
update public.products set purity = coalesce(
  case fineness when '750' then '18K' when '875' then '21K' when '916' then '22K' when '917' then '22K' when '999' then '24K' end,
  upper(substring(metal from '(?i)\m(18|21|22|24)\s*(?:k|kt|ct|carat|karat)\M')) || 'K');
update public.products set attributes = jsonb_build_object('hallmark', fineness) where purity is null and fineness not in ('', '583', '585');
update public.product_variants set purity = substring(material from '(?i)\m(18|21|22|24)\s*(?:k|kt|ct|carat|karat)\M') || 'K' where material ~* '\m(18|21|22|24)\s*(k|kt|ct|carat|karat)\M';
update public.products set metal = regexp_replace(metal, '^\s*(18|21|22|24)\s*(k|kt|ct|carat|karat)\M\s*', '', 'i') where metal ~* '^\s*(18|21|22|24)\s*(k|kt|ct|carat|karat)\M';
update public.products set metal = upper(left(metal, 1)) || substr(metal, 2) where metal <> '';
update public.product_variants set material = regexp_replace(material, '^\s*(18|21|22|24)\s*(k|kt|ct|carat|karat)\M\s*', '', 'i') where material ~* '^\s*(18|21|22|24)\s*(k|kt|ct|carat|karat)\M';
update public.product_variants set material = upper(left(material, 1)) || substr(material, 2) where material <> '';
-- a carat weight typed as free text moves to its own field
update public.products p set diamond_carat = x.ct, specs = (select coalesce(jsonb_agg(s), '[]') from jsonb_array_elements(p.specs) s where s ->> 'label' not ilike '%carat weight%')
from (select id, max(substring(s ->> 'value' from '([0-9]+(?:\.[0-9]+)?)\s*ct')::numeric) ct from public.products, jsonb_array_elements(specs) s
  where s ->> 'label' ilike '%carat weight%' group by id) x where x.id = p.id and x.ct > 0;

drop view public.product_cards;
create view public.product_cards with (security_invoker = true) as
select
  p.id, p.slug, p.name, p.tagline, p.price, p.compare_at_price, p.metal,
  (select string_agg(g.fineness, '') from public.gold_purities g where g.code = any (v.purities) and cardinality(v.purities) = 1) as fineness,
  coalesce(v.purities, '{}') as purities, p.diamond_carat, p.weight_grams, p.attributes,
  d.slug as department_slug, d.name as department_name, c.category_name,
  p.is_featured, p.is_bestseller, p.units_sold, p.created_at, p.status,
  (p.created_at > now() - interval '30 days') as is_new,
  coalesce(v.stock, 0) as stock,
  coalesce(v.variant_count, 0) as variant_count,
  v.only_variant_id,
  coalesce(v.min_price, p.price) as min_price,
  coalesce(v.max_price, p.price) as max_price,
  i.images,
  -- a product also belongs to the parents of its categories and to its department
  array(select distinct s from unnest(coalesce(c.slugs, '{}') || coalesce(c.parents, '{}') || d.slug) s where s is not null) as collection_slugs,
  lower(concat_ws(' ', p.name, p.tagline, array_to_string(v.purities, ' '), (select string_agg(g.fineness, ' ') from public.gold_purities g where g.code = any (v.purities)), p.metal, case when p.diamond_carat > 0 then 'diamond' end,
    (select string_agg(a.value, ' ') from jsonb_each_text(p.attributes) a), p.description, d.name, c.names)) as search_text
from public.products p
left join public.collections d on d.id = p.department_id
left join lateral (
  select sum(stock)::int as stock, count(*)::int as variant_count,
    case when count(*) = 1 then (array_agg(id))[1] end as only_variant_id,
    min(coalesce(price, p.price)) as min_price, max(coalesce(price, p.price)) as max_price,
    case when count(*) = 0 then array_remove(array[p.purity], null) else array_agg(distinct coalesce(purity, p.purity)) filter (where coalesce(purity, p.purity) is not null) end as purities
  from public.product_variants where product_id = p.id
) v on true
left join lateral (
  select jsonb_agg(jsonb_build_object('path', path, 'alt', alt) order by position)
    as images
  from (select * from public.product_images where product_id = p.id order by position limit 2) x
) i on true
left join lateral (
  select array_agg(c.slug) as slugs, array_agg(u.slug) as parents, string_agg(c.name, ' ') as names,
    (array_agg(c.name order by c.position) filter (where c.kind = 'category' and c.parent_id is not null))[1] as category_name
  from public.product_collections pc join public.collections c on c.id = pc.collection_id left join public.collections u on u.id = c.parent_id
  where pc.product_id = p.id
) c on true;
revoke all on public.product_cards from anon, authenticated;
grant select on public.product_cards to anon, authenticated, service_role;

-- only the option label changes: it now starts with the purity
create or replace function public.quote_cart(p_cart uuid, p_shipping uuid default null, p_country text default null)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  v_items jsonb; v_subtotal int; v_code text; d public.discounts; s public.shipping_methods;
  v_discount int := 0; v_shipping int; v_problem text; v_free boolean := false;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
      'variant_id', v.id, 'product_id', p.id, 'slug', p.slug, 'name', p.name,
      'label', concat_ws(' · ', case when exists (select 1 from public.product_variants o where o.product_id = p.id and o.purity is not null) then coalesce(v.purity, p.purity) end,
        case when v.size ~ '^([0-9.]+|[XSML]+)$' then 'Size ' || v.size else nullif(v.size, '') end, nullif(v.color, ''), nullif(v.material, '')),
      'unit_price', coalesce(v.price, p.price), 'quantity', ci.quantity, 'stock', v.stock,
      'available', p.status = 'active' and v.stock >= ci.quantity,
      'image', (select path from public.product_images where product_id = p.id order by position limit 1)
    ) order by ci.added_at), '[]'),
    coalesce(sum(coalesce(v.price, p.price)::bigint * ci.quantity), 0)
  into v_items, v_subtotal
  from public.cart_items ci
  join public.product_variants v on v.id = ci.variant_id
  join public.products p on p.id = v.product_id
  where ci.cart_id = p_cart;

  select discount_code into v_code from public.carts where id = p_cart;
  if v_code is not null then
    select * into d from public.discounts where code = v_code;
    if d.id is null or not d.is_active or (d.starts_at is not null and d.starts_at > now()) then
      v_problem := 'This code is not valid.';
    elsif d.ends_at is not null and d.ends_at < now() then
      v_problem := 'This code has expired.';
    elsif d.max_uses is not null and d.uses >= d.max_uses then
      v_problem := 'This code has been fully used.';
    elsif v_subtotal < d.min_subtotal then
      v_problem := 'min_subtotal';
    elsif d.type = 'percent' then v_discount := round(v_subtotal * d.value / 100.0);
    elsif d.type = 'fixed' then v_discount := least(d.value, v_subtotal);
    else v_free := true;
    end if;
  end if;

  if p_shipping is not null then
    select * into s from public.shipping_methods
      where id = p_shipping and is_active
        and (p_country is null or countries = '{}' or p_country = any (countries));
    if s.id is not null then
      v_shipping := case
        when v_free or (s.free_over is not null and v_subtotal - v_discount >= s.free_over) then 0
        else s.price end;
    end if;
  end if;

  return jsonb_build_object(
    'items', v_items, 'subtotal', v_subtotal,
    'code', v_code, 'code_problem', v_problem, 'code_min_subtotal', d.min_subtotal,
    'code_applied', v_code is not null and v_problem is null,
    'free_shipping', v_free, 'discount', v_discount,
    'shipping', v_shipping, 'shipping_name', s.name,
    'total', v_subtotal - v_discount + coalesce(v_shipping, 0));
end $$;

create or replace function public.save_product(p jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare v_id uuid := (p ->> 'id')::uuid; x jsonb; v_keep uuid[] := '{}'; v_variant uuid; i int := 0;
begin
  if v_id is null then
    insert into public.products (slug, name, price) values (p ->> 'slug', p ->> 'name', (p ->> 'price')::int) returning id into v_id;
  end if;
  update public.products set slug = p ->> 'slug', name = p ->> 'name', tagline = p ->> 'tagline',
    description = p ->> 'description', status = p ->> 'status', price = (p ->> 'price')::int,
    compare_at_price = (p ->> 'compare_at_price')::int, metal = p ->> 'metal', purity = p ->> 'purity', diamond_carat = (p ->> 'diamond_carat')::numeric,
    department_id = (p ->> 'department_id')::uuid, attributes = coalesce(p -> 'attributes', '{}'),
    weight_grams = (p ->> 'weight_grams')::numeric, specs = p -> 'specs', care = p ->> 'care',
    is_featured = (p ->> 'is_featured')::boolean, is_bestseller = (p ->> 'is_bestseller')::boolean,
    seo_title = p ->> 'seo_title', seo_description = p ->> 'seo_description', updated_at = now()
  where id = v_id;
  if not found then raise exception 'NOT_FOUND'; end if;

  delete from public.product_collections where product_id = v_id;
  insert into public.product_collections (product_id, collection_id)
    select v_id, value::uuid from jsonb_array_elements_text(p -> 'collections');

  delete from public.product_images where product_id = v_id;
  insert into public.product_images (product_id, path, alt, position)
    select v_id, e.value ->> 'path', e.value ->> 'alt', e.ordinality::int from jsonb_array_elements(p -> 'images') with ordinality e;

  select coalesce(array_agg((value ->> 'id')::uuid), '{}') into v_keep
    from jsonb_array_elements(p -> 'variants') where value ->> 'id' is not null;
  delete from public.product_variants where product_id = v_id and not id = any (v_keep);
  for x in select value from jsonb_array_elements(p -> 'variants') loop
    i := i + 1;
    v_variant := (x ->> 'id')::uuid;
    if v_variant is null then
      insert into public.product_variants (product_id, sku, purity, size, color, material, price, stock, position)
      values (v_id, nullif(x ->> 'sku', ''), x ->> 'purity', x ->> 'size', x ->> 'color', x ->> 'material', (x ->> 'price')::int, (x ->> 'stock')::int, i);
    else
      update public.product_variants set sku = nullif(x ->> 'sku', ''), purity = x ->> 'purity', size = x ->> 'size', color = x ->> 'color',
        material = x ->> 'material', price = (x ->> 'price')::int, position = i,
        stock = greatest(0, stock + (x ->> 'stock')::int - (x ->> 'stock_was')::int)
      where id = v_variant and product_id = v_id;
    end if;
  end loop;
  return v_id;
end $$;

-- ─────────────────────────────── Blog ───────────────────────────────

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  position int not null default 0
);
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  image_path text,
  image_alt text not null default '',
  author text not null default '',
  category_id uuid references public.blog_categories on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  published_at timestamptz,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);
create index on public.blog_posts (published_at desc) where status = 'published';
create index on public.blog_posts (category_id);

-- ────────────────────────── Access control ──────────────────────────

do $$ declare t text; begin
  foreach t in array array['gold_purities', 'spec_fields', 'blog_categories', 'blog_posts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Store owner manages" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;
create policy "Public reads" on public.gold_purities for select using (true);
create policy "Public reads" on public.spec_fields for select using (true);
create policy "Public reads" on public.blog_categories for select using (true);
create policy "Public reads" on public.blog_posts for select using (status = 'published' and published_at <= now());
revoke execute on function public.check_category(), public.set_spec_key() from public, anon, authenticated;

-- the ring sizing guide may be a PDF
update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'] where id = 'media';

-- ───────────────────── The owner's official policies ────────────────

update public.pages set title = 'Returns and refunds', intro = 'What to do if something arrives faulty, and when an item can come back.', is_draft = false, updated_at = now(),
  body = '## Faulty or damaged items

If an item reaches you faulty or damaged, tell us **within 24 hours of receiving your order**. The 24 hours start when the item is in your hands.

[Report a faulty item](/contact?subject=Faulty%20item) with your order number and a short description of the fault. We will reply and tell you what to do next.

## When an item can be returned

We accept a return only when both of these are true:

- The item is faulty.
- The fault is attributable to UMMIGOLD.

## Changes of mind

We cannot accept a return because you have changed your mind or no longer want the item. If you are unsure about a size, a material or a detail, [ask us](/contact) before you order and we will help you choose.

## Changes and cancellations

Once payment has been made, an order cannot be changed or cancelled. Please check your items, sizes and delivery address before you pay.

## Other questions about an order

[Contact us](/contact) with your order number and we will help.' where slug = 'returns';
update public.pages set updated_at = now(), body = case when position('## Ownership and risk' in body) > 0
    then replace(body, '## Ownership and risk', '## Changes and cancellations

Once payment has been made, an order cannot be changed or cancelled. You can still [contact us](/contact) for help with anything else about your order.

## Faulty items and returns

Tell us within 24 hours of receiving your order if an item is faulty or damaged. Items can be returned only if they are faulty and the fault is attributable to UMMIGOLD. The full policy is on our [returns page](/policies/returns).

' || '## Ownership and risk') else body || E'\n\n' || '## Changes and cancellations

Once payment has been made, an order cannot be changed or cancelled. You can still [contact us](/contact) for help with anything else about your order.

## Faulty items and returns

Tell us within 24 hours of receiving your order if an item is faulty or damaged. Items can be returned only if they are faulty and the fault is attributable to UMMIGOLD. The full policy is on our [returns page](/policies/returns).' end
  where slug = 'terms' and body not like '%cannot be changed or cancelled%';
update public.pages set updated_at = now(), body = replace(body, 'If a parcel is late, damaged or missing, [contact us](/contact) with your order number and we will take it up with the carrier.', 'If an item arrives faulty or damaged, tell us within 24 hours of receiving it. If a parcel is late or missing, [contact us](/contact) with your order number and we will take it up with the carrier.') where slug = 'shipping';
do $$ begin
  if not exists (select 1 from public.faqs) then return; end if; -- a new shop gets these from seed.sql or the dashboard
  delete from public.faqs where question = 'Can I return a piece?';
  update public.faqs set answer = 'Once payment has been made, an order cannot be changed or cancelled, so please check your items, sizes and delivery address before you pay. For anything else about your order, contact us with your order number and we will help.' where question = 'Can I change or cancel an order?';
  if not found then insert into public.faqs (topic, question, answer, position) values ('Orders', 'Can I change or cancel an order?', 'Once payment has been made, an order cannot be changed or cancelled, so please check your items, sizes and delivery address before you pay. For anything else about your order, contact us with your order number and we will help.', 2); end if;
  update public.faqs set answer = 'They show the fineness of the gold in parts per thousand: 750 is 18K, 875 is 21K, 916 is 22K and 999 is 24K.' where question = 'What do the numbers on each product mean?';
  if not found then insert into public.faqs (topic, question, answer, position) values ('Pieces', 'What do the numbers on each product mean?', 'They show the fineness of the gold in parts per thousand: 750 is 18K, 875 is 21K, 916 is 22K and 999 is 24K.', 4); end if;
  update public.faqs set answer = 'Open “Find your ring size” on any ring page. If you are unsure between two sizes, contact us before you order, because a paid order cannot be changed.' where question = 'How do I find my ring size?';
  if not found then insert into public.faqs (topic, question, answer, position) values ('Pieces', 'How do I find my ring size?', 'Open “Find your ring size” on any ring page. If you are unsure between two sizes, contact us before you order, because a paid order cannot be changed.', 5); end if;
  update public.faqs set answer = 'No. Karat (K) tells you how pure the gold is. Carat (ct) tells you how much a diamond weighs. A piece with both shows them separately.' where question = 'Are karat and carat the same thing?';
  if not found then insert into public.faqs (topic, question, answer, position) values ('Pieces', 'Are karat and carat the same thing?', 'No. Karat (K) tells you how pure the gold is. Carat (ct) tells you how much a diamond weighs. A piece with both shows them separately.', 6); end if;
  update public.faqs set answer = 'Items can be returned only if they are faulty and the fault is attributable to UMMIGOLD. We cannot accept returns because you have changed your mind or no longer want the item.' where question = 'Can I return an item?';
  if not found then insert into public.faqs (topic, question, answer, position) values ('Delivery and returns', 'Can I return an item?', 'Items can be returned only if they are faulty and the fault is attributable to UMMIGOLD. We cannot accept returns because you have changed your mind or no longer want the item.', 9); end if;
  update public.faqs set answer = 'Tell us within 24 hours of receiving your order. Send your order number and a short description of the fault through our contact page, and we will reply with what to do next.' where question = 'What should I do if an item arrives faulty or damaged?';
  if not found then insert into public.faqs (topic, question, answer, position) values ('Delivery and returns', 'What should I do if an item arrives faulty or damaged?', 'Tell us within 24 hours of receiving your order. Send your order number and a short description of the fault through our contact page, and we will reply with what to do next.', 10); end if;
end $$;
-- saved homepage and About text that still states the old return period or mentions 14K
update public.site_content set value = jsonb_set(value, '{items}', (select coalesce(jsonb_agg(case when i::text ilike '%14 days%'
    then jsonb_build_object('title', 'Faulty on arrival? Tell us', 'text', 'Let us know within 24 hours of receiving your order and we will help you put it right.') else i end order by n), '[]')
  from jsonb_array_elements(value -> 'items') with ordinality x(i, n))) where key = 'promises' and value::text ilike '%14 days%';
update public.site_content set value = replace(value::text, '585 for 14k', '875 for 21k')::jsonb where value::text like '%585 for 14k%';
update public.site_content set value = replace(value::text, 'That is 18 carat', 'That is 18K')::jsonb where value::text like '%That is 18 carat%';
