-- ShopZone / Supabase schema
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- Column names are camelCase to match the Node data layer exactly.

create extension if not exists "pgcrypto";

-- Categories ---------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  name text not null,
  icon text default '🛍️',
  color text default '#e5e7eb',
  description text default ''
);

-- Products -----------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  slug text,
  name text not null,
  description text default '',
  price numeric(12,2) not null,
  mrp numeric(12,2) not null,
  discount integer default 0,
  rating numeric(2,1) default 4.5,
  "reviewCount" integer default 0,
  stock integer default 0,
  image text not null,
  images jsonb default '[]'::jsonb,
  badge text,
  specs jsonb default '{}'::jsonb,
  "categoryId" text references public.categories(id) on delete set null,
  category text,
  trending boolean default false,
  "bestSeller" boolean default false,
  deal boolean default false,
  "createdAt" timestamptz default now()
);
create index if not exists products_category_idx on public.products("categoryId");

-- Profiles (mirrors Supabase Auth users) ------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  "passwordHash" text default 'supabase-managed',
  role text not null default 'user' check (role in ('user','admin')),
  phone text default '',
  address text default '',
  "createdAt" timestamptz default now()
);

-- Carts & wishlists ---------------------------------------------------------
create table if not exists public.carts (
  "userId" uuid primary key references public.profiles(id) on delete cascade,
  items jsonb default '[]'::jsonb,
  "updatedAt" timestamptz default now()
);

create table if not exists public.wishlists (
  "userId" uuid references public.profiles(id) on delete cascade,
  "productId" text references public.products(id) on delete cascade,
  primary key ("userId", "productId")
);

-- Orders -------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key,
  "userId" uuid references public.profiles(id) on delete set null,
  "userName" text,
  items jsonb not null default '[]'::jsonb,
  address jsonb not null default '{}'::jsonb,
  "paymentMethod" text,
  "paymentStatus" text,
  "transactionId" text,
  subtotal numeric(12,2) default 0,
  shipping numeric(12,2) default 0,
  discount numeric(12,2) default 0,
  total numeric(12,2) default 0,
  status text default 'Confirmed',
  "createdAt" timestamptz default now()
);
create index if not exists orders_user_idx on public.orders("userId");

-- Reviews ------------------------------------------------------------------
create table if not exists public.reviews (
  id text primary key,
  "productId" text references public.products(id) on delete cascade,
  "userId" uuid references public.profiles(id) on delete cascade,
  "userName" text,
  rating integer not null check (rating between 1 and 5),
  title text default '',
  comment text not null,
  "createdAt" timestamptz default now()
);
create index if not exists reviews_product_idx on public.reviews("productId");

-- Row Level Security -------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.profiles   enable row level security;
alter table public.carts      enable row level security;
alter table public.wishlists  enable row level security;
alter table public.orders     enable row level security;
alter table public.reviews    enable row level security;

-- Public catalogue is readable by anyone. All writes go through the Express
-- server using the service-role key, which bypasses RLS by design.
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (true);

drop policy if exists "public read reviews" on public.reviews;
create policy "public read reviews" on public.reviews for select using (true);

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles for select using (auth.uid() = id);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);

drop policy if exists "users manage own cart" on public.carts;
create policy "users manage own cart" on public.carts for all using (auth.uid() = "userId");

drop policy if exists "users manage own wishlist" on public.wishlists;
create policy "users manage own wishlist" on public.wishlists for all using (auth.uid() = "userId");

drop policy if exists "users read own orders" on public.orders;
create policy "users read own orders" on public.orders for select using (auth.uid() = "userId");

-- Give the server an admin profile after you sign up your own admin user:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
