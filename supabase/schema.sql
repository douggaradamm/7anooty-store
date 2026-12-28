-- 7anooty store schema. Run once in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_members
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to anon, authenticated;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text,
  image_url text,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null check (length(trim(name)) between 1 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text,
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= price),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_available boolean not null default true,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, position)
);

create table if not exists public.product_variations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  sku text,
  price_delta numeric(12,2) not null default 0,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- Starter catalog for the new store. Prices are in MAD; slugs keep this safe to rerun.
insert into public.categories (name, slug, description, image_url, is_featured, is_visible)
values
  ('Perfumes', 'perfumes', 'Everyday scents and small fragrance gifts.', '/products/category-perfumes.svg', true, true),
  ('Toys & Games', 'toys-games', 'Playful picks for little explorers.', '/products/category-toys.svg', true, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  is_featured = excluded.is_featured,
  is_visible = excluded.is_visible;

insert into public.products
  (category_id, name, slug, description, price, compare_at_price, stock_quantity, is_available, is_featured, status)
select c.id, sample.name, sample.slug, sample.description, sample.price, sample.compare_at_price,
  sample.stock_quantity, true, sample.is_featured, 'published'
from (values
  ('perfumes', 'Atlas Amber Eau de Parfum · 100 ml', 'atlas-amber-eau-de-parfum-100ml', 'A warm everyday fragrance with amber, soft spice, and a smooth woody finish.', 189::numeric, 229::numeric, 14, true),
  ('perfumes', 'Rose & Musk Eau de Parfum · 50 ml', 'rose-musk-eau-de-parfum-50ml', 'A soft rose opening settles into clean musk for a light, comfortable daily scent.', 145::numeric, 179::numeric, 18, true),
  ('perfumes', 'Oud Perfume Oil · 12 ml', 'oud-perfume-oil-12ml', 'A compact roll-on oil with a rich oud-inspired scent, easy to carry through the day.', 79::numeric, null::numeric, 25, true),
  ('perfumes', 'Fresh Citrus Body Mist · 100 ml', 'fresh-citrus-body-mist-100ml', 'A bright, clean body mist with a fresh citrus feel for quick everyday refreshes.', 69::numeric, null::numeric, 20, false),
  ('toys-games', 'Build & Create Block Set · 48 pcs', 'build-create-block-set-48-pcs', 'A 48-piece building set for open-ended stacking, sorting, and make-believe play.', 129::numeric, 159::numeric, 10, true),
  ('toys-games', 'Mini RC Drift Car', 'mini-rc-drift-car', 'A compact remote-control car made for quick turns and indoor racing fun.', 199::numeric, null::numeric, 8, true),
  ('toys-games', 'Plush Bunny Buddy', 'plush-bunny-buddy', 'A soft, huggable bunny companion for playtime, story time, and gifting.', 99::numeric, 119::numeric, 16, false),
  ('toys-games', 'Wooden Shape Sorter', 'wooden-shape-sorter', 'A simple wooden shape sorter for hands-on matching and early problem-solving.', 139::numeric, null::numeric, 12, false)
) as sample(category_slug, name, slug, description, price, compare_at_price, stock_quantity, is_featured)
join public.categories c on c.slug = sample.category_slug
on conflict (slug) do nothing;

insert into public.product_images (product_id, image_url, alt_text, position)
select p.id, sample.image_url, sample.alt_text, 0
from (values
  ('atlas-amber-eau-de-parfum-100ml', '/products/atlas-amber.svg', 'A dark amber perfume bottle on a charcoal background'),
  ('rose-musk-eau-de-parfum-50ml', '/products/rose-musk.svg', 'A pale glass perfume bottle with a simple rose label'),
  ('oud-perfume-oil-12ml', '/products/oud-roll-on.svg', 'A small dark roll-on perfume oil bottle'),
  ('fresh-citrus-body-mist-100ml', '/products/citrus-mist.svg', 'A minimal light-toned bottle of citrus body mist'),
  ('build-create-block-set-48-pcs', '/products/block-set.svg', 'A tidy arrangement of chunky building blocks'),
  ('mini-rc-drift-car', '/products/rc-car.svg', 'A small remote-control drift car shown from the front'),
  ('plush-bunny-buddy', '/products/plush-bunny.svg', 'A soft plush bunny toy with long ears'),
  ('wooden-shape-sorter', '/products/shape-sorter.svg', 'A small wooden shape sorter with four geometric pieces')
) as sample(slug, image_url, alt_text)
join public.products p on p.slug = sample.slug
where not exists (
  select 1 from public.product_images existing where existing.product_id = p.id and existing.position = 0
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 160),
  email text,
  phone text not null unique,
  address text,
  city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customers_email_idx on public.customers (lower(email)) where email is not null;
create index if not exists customers_phone_idx on public.customers (phone);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','completed','cancelled')),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null check (total >= 0),
  currency text not null default 'MAD',
  customer_name text not null,
  customer_email text,
  customer_phone text not null,
  delivery_address text not null,
  city text not null,
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variation_id uuid references public.product_variations(id) on delete set null,
  product_name text not null,
  variation_name text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0)
);

-- Returning a cancelled order to an active state reserves its stock again.
create or replace function public.sync_cancelled_order_stock()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_item record;
begin
  if old.status is distinct from new.status and new.status = 'cancelled' then
    for v_item in
      select product_id, variation_id, quantity from public.order_items where order_id = new.id
    loop
      if v_item.variation_id is not null then
        update public.product_variations
          set stock_quantity = stock_quantity + v_item.quantity
          where id = v_item.variation_id;
      elsif v_item.product_id is not null then
        update public.products
          set stock_quantity = stock_quantity + v_item.quantity
          where id = v_item.product_id;
      end if;
    end loop;
  elsif old.status = 'cancelled' and new.status is distinct from 'cancelled' then
    for v_item in
      select product_id, variation_id, quantity from public.order_items where order_id = new.id
    loop
      if v_item.variation_id is not null then
        update public.product_variations
          set stock_quantity = stock_quantity - v_item.quantity
          where id = v_item.variation_id and is_available and stock_quantity >= v_item.quantity;
      elsif v_item.product_id is not null then
        update public.products
          set stock_quantity = stock_quantity - v_item.quantity
          where id = v_item.product_id and is_available and status = 'published' and stock_quantity >= v_item.quantity;
      end if;
      if not found then
        raise exception 'Stock is no longer available to reopen this cancelled order';
      end if;
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_sync_cancelled_stock on public.orders;
create trigger orders_sync_cancelled_stock
after update of status on public.orders
for each row when (old.status is distinct from new.status)
execute function public.sync_cancelled_order_stock();

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default '7anooty',
  logo_url text,
  currency text not null default 'MAD',
  default_locale text not null default 'en' check (default_locale in ('en','fr','ar')),
  contact_email text,
  contact_phone text,
  whatsapp_number text,
  address text,
  city text,
  social_links jsonb not null default '{}'::jsonb,
  delivery_settings jsonb not null default '{}'::jsonb,
  opening_hours jsonb not null default '{}'::jsonb,
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.site_settings add column if not exists maintenance_mode boolean not null default false;
insert into public.site_settings (id, store_name, currency)
values (1, '7anooty', 'MAD')
on conflict (id) do nothing;

create table if not exists public.homepage_content (
  id integer primary key default 1 check (id = 1),
  hero_title text not null default 'Welcome to 7anooty',
  hero_subtitle text not null default '',
  hero_image_url text,
  hero_cta_label text not null default 'Explore the shop',
  about_title text not null default 'About the store',
  about_body text not null default '',
  footer_content text not null default '',
  banners jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.homepage_content (id, hero_title)
values (1, 'Welcome to 7anooty')
on conflict (id) do nothing;

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  quote text not null,
  attribution text,
  is_published boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new' check (status in ('new','read','replied')),
  created_at timestamptz not null default now()
);

alter table public.admin_members enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variations enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.homepage_content enable row level security;
alter table public.testimonials enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

create policy "admins read own membership" on public.admin_members
for select to authenticated using (user_id = (select auth.uid()) or public.is_store_admin());

create policy "public read visible categories" on public.categories
for select to anon, authenticated using (is_visible or public.is_store_admin());
create policy "admins manage categories" on public.categories
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public read published products" on public.products
for select to anon, authenticated using (status = 'published' or public.is_store_admin());
create policy "admins manage products" on public.products
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public read published product images" on public.product_images
for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.is_store_admin()))
);
create policy "admins manage product images" on public.product_images
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public read available variations" on public.product_variations
for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.is_store_admin()))
);
create policy "admins manage variations" on public.product_variations
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "admins manage customers" on public.customers
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
create policy "admins manage orders" on public.orders
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
create policy "admins manage order items" on public.order_items
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public read store settings" on public.site_settings
for select to anon, authenticated using (true);
create policy "admins update store settings" on public.site_settings
for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public read homepage content" on public.homepage_content
for select to anon, authenticated using (true);
create policy "admins update homepage content" on public.homepage_content
for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public read published testimonials" on public.testimonials
for select to anon, authenticated using (is_published or public.is_store_admin());
create policy "admins manage testimonials" on public.testimonials
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "public subscribe newsletter" on public.newsletter_subscribers
for insert to anon, authenticated with check (length(email) <= 254);
create policy "admins read subscribers" on public.newsletter_subscribers
for select to authenticated using (public.is_store_admin());

create policy "public submit contact form" on public.contact_messages
for insert to anon, authenticated with check (
  length(trim(name)) between 1 and 160
  and length(trim(email)) between 3 and 254
  and length(trim(message)) between 10 and 5000
);
create policy "admins read contact messages" on public.contact_messages
for select to authenticated using (public.is_store_admin());
create policy "admins update contact messages" on public.contact_messages
for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-assets', 'store-assets', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "admins upload store assets" on storage.objects
for insert to authenticated with check (bucket_id = 'store-assets' and public.is_store_admin());
create policy "admins update store assets" on storage.objects
for update to authenticated using (bucket_id = 'store-assets' and public.is_store_admin())
with check (bucket_id = 'store-assets' and public.is_store_admin());
create policy "admins delete store assets" on storage.objects
for delete to authenticated using (bucket_id = 'store-assets' and public.is_store_admin());

-- Public checkout RPC validates current prices and reserves stock in one database transaction.
create or replace function public.place_store_order(
  p_customer jsonb,
  p_items jsonb,
  p_delivery_fee numeric default 0,
  p_currency text default 'MAD'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_name text;
  v_email text;
  v_phone text;
  v_address text;
  v_city text;
  v_note text;
  v_subtotal numeric(12,2) := 0;
  v_delivery numeric(12,2) := greatest(coalesce(p_delivery_fee, 0), 0);
  v_total numeric(12,2);
  v_currency text := upper(coalesce(p_currency, 'MAD'));
  v_item jsonb;
  v_line jsonb;
  v_lines jsonb := '[]'::jsonb;
  v_product public.products%rowtype;
  v_variation public.product_variations%rowtype;
  v_product_id uuid;
  v_variation_id uuid;
  v_quantity integer;
  v_unit_price numeric(12,2);
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
    raise exception 'Invalid cart';
  end if;

  v_name := trim(coalesce(p_customer->>'name', ''));
  v_email := nullif(trim(coalesce(p_customer->>'email', '')), '');
  v_phone := trim(coalesce(p_customer->>'phone', ''));
  v_address := trim(coalesce(p_customer->>'address', ''));
  v_city := trim(coalesce(p_customer->>'city', ''));
  v_note := nullif(trim(coalesce(p_customer->>'note', '')), '');

  if length(v_name) < 1 or length(v_name) > 160 or length(v_phone) < 6 or length(v_phone) > 40
    or length(v_address) < 4 or length(v_address) > 500 or length(v_city) < 1 or length(v_city) > 120 then
    raise exception 'Invalid customer details';
  end if;
  if v_email is not null and (length(v_email) > 254 or v_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+.[A-Z]{2,}$') then
    raise exception 'Invalid email';
  end if;
  if v_currency !~ '^[A-Z]{3}$' then
    v_currency := 'MAD';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := nullif(v_item->>'product_id', '')::uuid;
    v_variation_id := nullif(v_item->>'variation_id', '')::uuid;
    v_quantity := (v_item->>'quantity')::integer;
    if v_product_id is null or v_quantity < 1 or v_quantity > 50 then
      raise exception 'Invalid cart item';
    end if;

    select * into v_product from public.products
      where id = v_product_id and status = 'published' and is_available = true
      for update;
    if not found then
      raise exception 'Product unavailable';
    end if;

    if v_variation_id is not null then
      select * into v_variation from public.product_variations
        where id = v_variation_id and product_id = v_product_id and is_available = true and stock_quantity >= v_quantity
        for update;
      if not found then
        raise exception 'Variation stock unavailable';
      end if;
      update public.product_variations set stock_quantity = stock_quantity - v_quantity where id = v_variation_id;
      v_unit_price := v_product.price + v_variation.price_delta;
      v_line := jsonb_build_object(
        'product_id', v_product.id, 'variation_id', v_variation.id,
        'product_name', v_product.name, 'variation_name', v_variation.name,
        'quantity', v_quantity, 'unit_price', v_unit_price, 'line_total', v_unit_price * v_quantity
      );
    else
      if v_product.stock_quantity < v_quantity then
        raise exception 'Product stock unavailable';
      end if;
      update public.products set stock_quantity = stock_quantity - v_quantity where id = v_product_id;
      v_unit_price := v_product.price;
      v_line := jsonb_build_object(
        'product_id', v_product.id, 'variation_id', null,
        'product_name', v_product.name, 'variation_name', null,
        'quantity', v_quantity, 'unit_price', v_unit_price, 'line_total', v_unit_price * v_quantity
      );
    end if;

    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
    v_lines := v_lines || jsonb_build_array(v_line);
  end loop;

  insert into public.customers (name, email, phone, address, city)
  values (v_name, v_email, v_phone, v_address, v_city)
  on conflict (phone) do update set
    name = excluded.name,
    email = excluded.email,
    address = excluded.address,
    city = excluded.city,
    updated_at = now()
  returning id into v_customer_id;

  v_total := v_subtotal + v_delivery;
  v_order_number := '7A-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.orders (
    order_number, customer_id, status, subtotal, delivery_fee, total, currency,
    customer_name, customer_email, customer_phone, delivery_address, city, customer_note
  ) values (
    v_order_number, v_customer_id, 'pending', v_subtotal, v_delivery, v_total, v_currency,
    v_name, v_email, v_phone, v_address, v_city, v_note
  ) returning id into v_order_id;

  for v_line in select value from jsonb_array_elements(v_lines)
  loop
    insert into public.order_items (
      order_id, product_id, variation_id, product_name, variation_name, quantity, unit_price, line_total
    ) values (
      v_order_id,
      (v_line->>'product_id')::uuid,
      nullif(v_line->>'variation_id', '')::uuid,
      v_line->>'product_name',
      v_line->>'variation_name',
      (v_line->>'quantity')::integer,
      (v_line->>'unit_price')::numeric,
      (v_line->>'line_total')::numeric
    );
  end loop;

  return jsonb_build_object('order_number', v_order_number, 'total', v_total, 'currency', v_currency);
end;
$$;
revoke all on function public.place_store_order(jsonb, jsonb, numeric, text) from public;
grant execute on function public.place_store_order(jsonb, jsonb, numeric, text) to anon, authenticated;

-- Store admin access codes and SUPABASE_SERVICE_ROLE_KEY only in server-side environment variables.
-- The app validates signed access-code sessions before any service-role operation.

