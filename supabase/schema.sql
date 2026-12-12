-- Oasis House Beverage · Complete Relational Schema for Supabase
-- Run once in Supabase SQL Editor: https://supabase.com/dashboard/project/olcawbirueytovhxuxtw/sql/new

create table if not exists public.categories (
  id text primary key,
  name text not null,
  icon text not null default 'Sparkles',
  color text not null default '#2F5D3A',
  description text not null default '',
  subcategories jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 1
);

create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  contact_person text not null,
  phone text not null,
  email text not null,
  address text not null,
  lead_time_days integer not null default 3,
  rating numeric not null default 4.8,
  status text not null default 'Active'
);

create table if not exists public.products (
  id text primary key,
  sku text not null,
  name text not null,
  category_id text not null,
  subcategory text not null default '',
  description text not null default '',
  variants jsonb not null default '[]'::jsonb,
  supplier_id text not null,
  shelf_life_days integer not null default 180,
  ingredients text not null default '',
  nutrition jsonb not null default '{}'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  age_restricted boolean not null default false,
  status text not null default 'Active',
  images jsonb not null default '[]'::jsonb,
  created_at text not null,
  sold_count integer not null default 0,
  rating_avg numeric not null default 5.0
);

create table if not exists public.customers (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null,
  addresses jsonb not null default '[]'::jsonb,
  saved_addresses jsonb not null default '[]'::jsonb,
  region text not null default 'Bacolod City',
  loyalty_points integer not null default 0,
  join_date text not null,
  status text not null default 'Active'
);

create table if not exists public.orders (
  id text primary key,
  customer_id text not null,
  customer_name text,
  customer_email text,
  customer_phone text,
  order_type text default 'Delivery',
  table_number text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  discount numeric not null default 0,
  promo_code text,
  vat numeric not null default 0,
  delivery_fee numeric not null default 0,
  total numeric not null default 0,
  payment_method text not null,
  address text not null,
  region text default 'Bacolod City',
  time_slot text not null,
  tracking_number text,
  status text not null default 'Pending',
  status_history jsonb not null default '[]'::jsonb,
  created_at text not null
);

create table if not exists public.reviews (
  id text primary key,
  product_id text not null,
  customer_name text not null,
  rating integer not null,
  comment text not null,
  created_at text not null
);

create table if not exists public.promotions (
  id text primary key,
  name text not null,
  code text not null,
  type text not null,
  value numeric not null,
  min_spend numeric not null default 0,
  category_id text,
  start_date text not null,
  end_date text not null,
  active boolean not null default true
);

create table if not exists public.purchase_orders (
  id text primary key,
  supplier_id text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric not null default 0,
  status text not null default 'Draft',
  created_at text not null,
  received_at text
);

create table if not exists public.stock_movements (
  id text primary key,
  product_id text not null,
  volume text not null,
  change integer not null,
  reason text not null,
  location text,
  note text,
  at text not null
);

create table if not exists public.notifications (
  id text primary key,
  text text not null,
  type text not null,
  read boolean not null default false,
  at text not null,
  link text
);

create table if not exists public.shipping_zones (
  id text primary key,
  name text not null,
  region text not null,
  fee numeric not null default 50,
  free_threshold numeric not null default 1000,
  estimated_days text not null,
  active boolean not null default true
);

create table if not exists public.support_tickets (
  id text primary key,
  customer_id text not null,
  customer_name text not null,
  subject text not null,
  message text not null,
  status text not null default 'Open',
  created_at text not null,
  replies jsonb not null default '[]'::jsonb
);

create table if not exists public.returns (
  id text primary key,
  order_id text not null,
  product_id text not null,
  volume text not null,
  qty integer not null,
  reason text not null,
  refund_amount numeric not null default 0,
  status text not null default 'Logged',
  at text not null
);

create table if not exists public.sign_in_attempts (
  id text primary key,
  email text not null,
  success boolean not null,
  reason text,
  ip text not null,
  at text not null
);

create table if not exists public.olap_logs (
  id text primary key,
  operation text not null,
  details text not null,
  engine_mode text not null,
  at text not null
);

create table if not exists public.app_settings (
  id text primary key,
  config jsonb not null default '{}'::jsonb
);

-- Enable RLS and grant live read/write access for the Oasis House app
do $$
declare
  t text;
begin
  foreach t in array array[
    'categories','suppliers','products','customers','orders','reviews',
    'promotions','purchase_orders','stock_movements','notifications',
    'shipping_zones','support_tickets','returns','sign_in_attempts',
    'olap_logs','app_settings'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "public_all_%s" on public.%I;', t, t);
    execute format('create policy "public_all_%s" on public.%I for all to anon, authenticated using (true) with check (true);', t, t);
  end loop;
end $$;
