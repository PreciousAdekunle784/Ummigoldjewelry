-- UMMIGOLD store schema.
-- Money is stored in minor units (cents). All totals are calculated in the database,
-- never trusted from the browser.

create extension if not exists pg_trgm with schema extensions;

-- ───────────────────────────── People ─────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table public.customer_notes (
  user_id uuid primary key references public.profiles on delete cascade,
  note text not null default '',
  updated_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- ──────────────────────────── Catalogue ────────────────────────────

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  -- category: what a piece is (rings). edit: a curated group (diamond jewellery).
  kind text not null default 'edit' check (kind in ('category', 'edit')),
  -- automatic collections fill themselves; null means products are assigned by hand
  rule text check (rule in ('new', 'bestseller', 'featured')),
  image_path text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  price int not null check (price >= 0),
  compare_at_price int check (compare_at_price > 0),
  metal text not null default '',
  fineness text not null default '',
  weight_grams numeric(8,2),
  specs jsonb not null default '[]',
  care text not null default '',
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  units_sold int not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_collections (
  product_id uuid not null references public.products on delete cascade,
  collection_id uuid not null references public.collections on delete cascade,
  primary key (product_id, collection_id)
);
create index on public.product_collections (collection_id);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  sku text unique,
  size text not null default '',
  color text not null default '',
  material text not null default '',
  price int check (price >= 0), -- null: use the product price
  stock int not null default 0 check (stock >= 0),
  position int not null default 0,
  unique (product_id, size, color, material)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  path text not null,
  alt text not null default '',
  position int not null default 0
);
create index on public.product_images (product_id, position);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  author_name text not null,
  rating int not null check (rating between 1 and 5),
  body text not null default '' check (length(body) <= 2000),
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

-- One flat row per product for grids, search and filtering.
create view public.product_cards with (security_invoker = true) as
select
  p.id, p.slug, p.name, p.tagline, p.price, p.compare_at_price, p.metal, p.fineness, p.weight_grams,
  p.is_featured, p.is_bestseller, p.units_sold, p.created_at, p.status,
  (p.created_at > now() - interval '30 days') as is_new,
  coalesce(v.stock, 0) as stock,
  coalesce(v.variant_count, 0) as variant_count,
  v.only_variant_id,
  coalesce(v.min_price, p.price) as min_price,
  coalesce(v.max_price, p.price) as max_price,
  i.images,
  coalesce(c.slugs, '{}') as collection_slugs,
  lower(concat_ws(' ', p.name, p.tagline, p.metal, p.fineness, p.description, c.names)) as search_text
from public.products p
left join lateral (
  select sum(stock)::int as stock, count(*)::int as variant_count,
    case when count(*) = 1 then (array_agg(id))[1] end as only_variant_id,
    min(coalesce(price, p.price)) as min_price, max(coalesce(price, p.price)) as max_price
  from public.product_variants where product_id = p.id
) v on true
left join lateral (
  select jsonb_agg(jsonb_build_object('path', path, 'alt', alt) order by position)
    as images
  from (select * from public.product_images where product_id = p.id order by position limit 2) x
) i on true
left join lateral (
  select array_agg(c.slug) as slugs, string_agg(c.name, ' ') as names
  from public.product_collections pc join public.collections c on c.id = pc.collection_id
  where pc.product_id = p.id
) c on true;

-- ────────────────────────────── Content ─────────────────────────────

-- Editable site copy and banners. Public by design: never store secrets here.
create table public.site_content (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.pages (
  slug text primary key,
  title text not null,
  intro text not null default '',
  body text not null default '',
  is_draft boolean not null default false, -- starter text the owner has not reviewed yet
  updated_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  topic text not null default 'Orders',
  question text not null,
  answer text not null,
  position int not null default 0
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  detail text not null default '',
  quote text not null,
  is_published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null default '',
  message text not null,
  is_handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

-- ─────────────────────────── Selling rules ──────────────────────────

create table public.discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,32}$'),
  type text not null check (type in ('percent', 'fixed', 'free_shipping')),
  value int not null default 0 check (value >= 0),
  min_subtotal int not null default 0 check (min_subtotal >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses int check (max_uses > 0),
  uses int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (type <> 'percent' or value between 1 and 100)
);

create table public.shipping_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  estimate text not null default '',
  price int not null default 0 check (price >= 0),
  free_over int check (free_over >= 0),
  countries text[] not null default '{}', -- ISO codes; empty means everywhere
  is_active boolean not null default true,
  position int not null default 0
);

-- ───────────────────────── Carts & wishlists ────────────────────────
-- Reached only by the server (service role). The cart id lives in an httpOnly cookie.

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users on delete cascade,
  discount_code text,
  updated_at timestamptz not null default now()
);
create table public.cart_items (
  cart_id uuid not null references public.carts on delete cascade,
  variant_id uuid not null references public.product_variants on delete cascade,
  quantity int not null check (quantity between 1 and 20),
  added_at timestamptz not null default now(),
  primary key (cart_id, variant_id)
);
create table public.wishlist_items (
  cart_id uuid not null references public.carts on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  added_at timestamptz not null default now(),
  primary key (cart_id, product_id)
);

-- ────────────────────────────── Orders ──────────────────────────────

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default 'UG-' || nextval('public.order_number_seq'),
  access_token uuid not null default gen_random_uuid(), -- lets a guest open their confirmation
  user_id uuid references auth.users on delete set null,
  email text not null,
  phone text not null,
  full_name text not null,
  address jsonb not null,
  customer_note text not null default '',
  currency text not null,
  subtotal int not null,
  discount_code text,
  discount_total int not null default 0,
  shipping_method text not null,
  shipping_total int not null default 0,
  total int not null,
  status text not null default 'received'
    check (status in ('received', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid', 'refunded')),
  payment_provider text not null,
  payment_reference text,
  paid_at timestamptz,
  carrier text not null default '',
  tracking_number text not null default '',
  tracking_url text not null default '',
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (created_at desc);
create index on public.orders (user_id);
create index on public.orders (lower(email));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  product_id uuid references public.products on delete set null,
  variant_id uuid references public.product_variants on delete set null,
  name text not null,
  variant_label text not null default '',
  sku text,
  image_path text,
  unit_price int not null,
  quantity int not null check (quantity > 0)
);
create index on public.order_items (order_id);
create index on public.order_items (product_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders on delete cascade,
  message text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.order_events (order_id, created_at);

-- Prices a cart. The cart page, checkout and place_order all use this one function.
create function public.quote_cart(p_cart uuid, p_shipping uuid default null, p_country text default null)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  v_items jsonb; v_subtotal int; v_code text; d public.discounts; s public.shipping_methods;
  v_discount int := 0; v_shipping int; v_problem text; v_free boolean := false;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
      'variant_id', v.id, 'product_id', p.id, 'slug', p.slug, 'name', p.name,
      'label', concat_ws(' · ', case when v.size ~ '^([0-9.]+|[XSML]+)$' then 'Size ' || v.size else nullif(v.size, '') end, nullif(v.color, ''), nullif(v.material, '')),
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

-- Turns a cart into an order in one transaction: re-prices, checks and reserves stock.
create function public.place_order(
  p_cart uuid, p_user uuid, p_customer jsonb, p_address jsonb, p_shipping uuid,
  p_provider text, p_currency text, p_expected_total int
) returns jsonb language plpgsql set search_path = '' as $$
declare q jsonb; it jsonb; o public.orders;
begin
  perform 1 from public.carts where id = p_cart for update;
  -- lock in a fixed order so two shoppers buying the last piece cannot both succeed
  perform 1 from public.product_variants v join public.cart_items ci on ci.variant_id = v.id
    where ci.cart_id = p_cart order by v.id for update of v;
  perform 1 from public.discounts d join public.carts c on c.discount_code = d.code
    where c.id = p_cart for update of d;

  q := public.quote_cart(p_cart, p_shipping, p_address ->> 'country');
  if jsonb_array_length(q -> 'items') = 0 then raise exception 'CART_EMPTY'; end if;
  if q ->> 'shipping' is null then raise exception 'SHIPPING_UNAVAILABLE'; end if;
  if q ->> 'code_problem' is not null then raise exception 'DISCOUNT_INVALID'; end if;
  for it in select * from jsonb_array_elements(q -> 'items') loop
    if not (it ->> 'available')::boolean then raise exception 'OUT_OF_STOCK:%', it ->> 'name'; end if;
  end loop;
  if (q ->> 'total')::int <> p_expected_total then raise exception 'TOTAL_CHANGED'; end if;

  insert into public.orders (user_id, email, phone, full_name, customer_note, address, currency,
    subtotal, discount_code, discount_total, shipping_method, shipping_total, total, payment_provider)
  values (p_user, lower(p_customer ->> 'email'), p_customer ->> 'phone', p_customer ->> 'full_name',
    coalesce(p_customer ->> 'note', ''), p_address, p_currency,
    (q ->> 'subtotal')::int, q ->> 'code', (q ->> 'discount')::int,
    q ->> 'shipping_name', (q ->> 'shipping')::int, (q ->> 'total')::int, p_provider)
  returning * into o;

  insert into public.order_items (order_id, product_id, variant_id, name, variant_label, sku, image_path, unit_price, quantity)
  select o.id, (x ->> 'product_id')::uuid, (x ->> 'variant_id')::uuid, x ->> 'name', x ->> 'label', v.sku,
    x ->> 'image', (x ->> 'unit_price')::int, (x ->> 'quantity')::int
  from jsonb_array_elements(q -> 'items') x
  join public.product_variants v on v.id = (x ->> 'variant_id')::uuid;

  update public.product_variants v set stock = v.stock - i.quantity
    from public.order_items i where i.order_id = o.id and i.variant_id = v.id;
  update public.products p set units_sold = p.units_sold + i.q
    from (select product_id, sum(quantity)::int q from public.order_items where order_id = o.id group by 1) i
    where p.id = i.product_id;
  if q ->> 'code' is not null then
    update public.discounts set uses = uses + 1 where code = q ->> 'code';
  end if;

  insert into public.order_events (order_id, message) values (o.id, 'Order received');
  delete from public.cart_items where cart_id = p_cart;
  update public.carts set discount_code = null, updated_at = now() where id = p_cart;
  return jsonb_build_object('id', o.id, 'number', o.number, 'access_token', o.access_token, 'total', o.total);
end $$;

-- Marks an order paid once. Returns false when it already was, so webhooks can retry safely.
create function public.mark_order_paid(p_order uuid, p_reference text) returns boolean
language plpgsql set search_path = '' as $$
begin
  update public.orders set payment_status = 'paid', paid_at = now(), updated_at = now(),
      payment_reference = coalesce(nullif(p_reference, ''), payment_reference),
      status = case when status = 'received' then 'processing' else status end
    where id = p_order and payment_status = 'unpaid';
  if not found then return false; end if;
  insert into public.order_events (order_id, message) values (p_order, 'Payment confirmed');
  return true;
end $$;

-- Cancels once and returns the pieces to stock.
create function public.cancel_order(p_order uuid, p_reason text) returns boolean
language plpgsql set search_path = '' as $$
begin
  update public.orders set status = 'cancelled', updated_at = now()
    where id = p_order and status in ('received', 'processing');
  if not found then return false; end if;
  update public.product_variants v set stock = v.stock + i.quantity
    from public.order_items i where i.order_id = p_order and i.variant_id = v.id;
  update public.products p set units_sold = greatest(0, p.units_sold - i.q)
    from (select product_id, sum(quantity)::int q from public.order_items where order_id = p_order group by 1) i
    where p.id = i.product_id;
  update public.discounts d set uses = greatest(0, d.uses - 1)
    from public.orders o where o.id = p_order and d.code = o.discount_code;
  insert into public.order_events (order_id, message) values (p_order, p_reason);
  return true;
end $$;

-- Moves a guest's cart and wishlist into their account when they sign in.
create function public.claim_cart(p_guest uuid, p_user uuid) returns uuid
language plpgsql set search_path = '' as $$
declare v_mine uuid;
begin
  -- a guest cart that already belongs to someone else is never merged
  if p_guest is not null and not exists (select 1 from public.carts where id = p_guest and (user_id is null or user_id = p_user))
    then p_guest := null; end if;
  insert into public.carts (user_id) values (p_user) on conflict (user_id) do update set updated_at = now()
    returning id into v_mine;
  if p_guest is not null and p_guest <> v_mine then
    insert into public.cart_items (cart_id, variant_id, quantity, added_at)
      select v_mine, variant_id, quantity, added_at from public.cart_items where cart_id = p_guest
      on conflict (cart_id, variant_id) do update set quantity = greatest(excluded.quantity, public.cart_items.quantity);
    insert into public.wishlist_items (cart_id, product_id, added_at)
      select v_mine, product_id, added_at from public.wishlist_items where cart_id = p_guest on conflict do nothing;
    update public.carts set discount_code = coalesce(discount_code, (select discount_code from public.carts where id = p_guest))
      where id = v_mine;
    delete from public.carts where id = p_guest;
  end if;
  return v_mine;
end $$;

-- Saves a product with its images, options and collections in one transaction.
-- Runs with the caller's rights, so row security still applies.
-- Stock is applied as a change (new - loaded) so an order placed while the form was open is not undone.
create function public.save_product(p jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare v_id uuid := (p ->> 'id')::uuid; x jsonb; v_keep uuid[] := '{}'; v_variant uuid; i int := 0;
begin
  if v_id is null then
    insert into public.products (slug, name, price) values (p ->> 'slug', p ->> 'name', (p ->> 'price')::int) returning id into v_id;
  end if;
  update public.products set slug = p ->> 'slug', name = p ->> 'name', tagline = p ->> 'tagline',
    description = p ->> 'description', status = p ->> 'status', price = (p ->> 'price')::int,
    compare_at_price = (p ->> 'compare_at_price')::int, metal = p ->> 'metal', fineness = p ->> 'fineness',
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
      insert into public.product_variants (product_id, sku, size, color, material, price, stock, position)
      values (v_id, nullif(x ->> 'sku', ''), x ->> 'size', x ->> 'color', x ->> 'material', (x ->> 'price')::int, (x ->> 'stock')::int, i);
    else
      update public.product_variants set sku = nullif(x ->> 'sku', ''), size = x ->> 'size', color = x ->> 'color',
        material = x ->> 'material', price = (x ->> 'price')::int, position = i,
        stock = greatest(0, stock + (x ->> 'stock')::int - (x ->> 'stock_was')::int)
      where id = v_variant and product_id = v_id;
    end if;
  end loop;
  return v_id;
end $$;

create table public.rate_limits (
  key text not null,
  hit_at timestamptz not null default now()
);
create index on public.rate_limits (key, hit_at);
-- Records an attempt; returns false once p_max attempts have been made in the window.
create function public.allow_attempt(p_key text, p_max int, p_seconds int) returns boolean
language plpgsql set search_path = '' as $$
begin
  delete from public.rate_limits where hit_at < now() - interval '1 day';
  if (select count(*) from public.rate_limits where key = p_key and hit_at > now() - make_interval(secs => p_seconds)) >= p_max
    then return false; end if;
  insert into public.rate_limits (key) values (p_key);
  return true;
end $$;

-- ───────────────────────────── Dashboard ────────────────────────────

create view public.admin_customers with (security_invoker = true) as
select p.*, coalesce(o.orders, 0)::int as orders, coalesce(o.spent, 0)::bigint as spent, o.last_order_at
from public.profiles p
left join lateral (
  select count(*) as orders, sum(total) filter (where payment_status = 'paid') as spent, max(created_at) as last_order_at
  from public.orders where user_id = p.id
) o on true;

create function public.admin_analytics(p_days int default 30) returns jsonb
language plpgsql stable set search_path = '' as $$
declare v_from date := (now() at time zone 'utc')::date - (least(greatest(p_days, 1), 366) - 1); r jsonb;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN' using errcode = '42501'; end if;
  with o as (select *, (created_at at time zone 'utc')::date as day from public.orders
             where (created_at at time zone 'utc')::date >= v_from and status <> 'cancelled'),
  paid as (select * from o where payment_status = 'paid')
  select jsonb_build_object(
    'sales', (select coalesce(sum(total), 0) from paid),
    'orders', (select count(*) from o),
    'paid_orders', (select count(*) from paid),
    'average', (select coalesce(round(avg(total)), 0) from paid),
    'awaiting', (select coalesce(sum(total), 0) from o where payment_status = 'unpaid'),
    'awaiting_orders', (select count(*) from o where payment_status = 'unpaid'),
    'trend', (select jsonb_agg(jsonb_build_object('day', g::date, 'sales',
        (select coalesce(sum(total), 0) from paid where day = g::date), 'orders',
        (select count(*) from o where day = g::date)) order by g)
      from generate_series(v_from::timestamp, (now() at time zone 'utc')::date::timestamp, interval '1 day') g),
    'bestsellers', (select coalesce(jsonb_agg(b), '[]') from (
        select i.product_id, i.name, sum(i.quantity)::int as units, sum(i.quantity * i.unit_price)::bigint as revenue
        from public.order_items i join paid on paid.id = i.order_id
        group by 1, 2 order by units desc, revenue desc limit 6) b)
  ) into r;
  return r;
end $$;

-- ────────────────────────── Access control ──────────────────────────

do $$ declare t text; begin
  foreach t in array array['profiles','admin_users','customer_notes','collections','products','product_collections',
    'product_variants','product_images','reviews','site_content','pages','faqs','testimonials','contact_messages',
    'newsletter_subscribers','discounts','shipping_methods','carts','cart_items','wishlist_items','orders',
    'order_items','order_events','rate_limits'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  -- signed-in store owners get full access; is_admin() decides, row by row
  foreach t in array array['profiles','customer_notes','collections','products','product_collections','product_variants',
    'product_images','reviews','site_content','pages','faqs','testimonials','contact_messages',
    'newsletter_subscribers','discounts','shipping_methods','orders','order_items','order_events'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Store owner manages" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;
revoke all on public.product_cards, public.admin_customers from anon, authenticated;
grant select on public.product_cards to anon, authenticated, service_role;
grant select on public.admin_customers to authenticated, service_role;
grant usage on sequence public.order_number_seq to service_role;
grant usage, select on all sequences in schema public to service_role, authenticated;

grant select on public.collections, public.products, public.product_collections, public.product_variants,
  public.product_images, public.site_content, public.pages, public.faqs, public.testimonials,
  public.shipping_methods to anon;
-- the reviewer's account id stays private
grant select (id, product_id, author_name, rating, body, status, created_at) on public.reviews to anon;

create policy "Public reads" on public.collections for select using (is_published);
create policy "Public reads" on public.products for select using (status = 'active');
create policy "Public reads" on public.product_collections for select using (true);
create policy "Public reads" on public.product_variants for select
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'active'));
create policy "Public reads" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'active'));
create policy "Public reads" on public.reviews for select to anon using (status = 'published');
create policy "Public reads" on public.site_content for select using (true);
create policy "Public reads" on public.pages for select using (true);
create policy "Public reads" on public.faqs for select using (true);
create policy "Public reads" on public.testimonials for select using (is_published);
create policy "Public reads" on public.shipping_methods for select using (is_active);

create policy "Own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "Own order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- Functions are callable by everyone unless revoked. Only the server may touch carts and orders.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.admin_analytics(int), public.mark_order_paid(uuid, text), public.cancel_order(uuid, text),
  public.save_product(jsonb) to authenticated;

-- ───────────────────────────── Media ────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "Store owner uploads media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Store owner sees media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "Store owner removes media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
