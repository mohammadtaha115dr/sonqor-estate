-- اجرا در Supabase Dashboard > SQL Editor
create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  deal_type text not null check (deal_type in ('خرید','اجاره','رهن کامل')),
  property_type text not null check (property_type in ('آپارتمان','خانه','زمین','مغازه','باغ','اداری')),
  price numeric(16,0),
  deposit_amount numeric(16,0),
  rent_amount numeric(16,0),
  area numeric(10,2) not null default 0,
  rooms integer not null default 0,
  neighborhood text,
  address text,
  description text,
  cover_url text,
  images jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

alter table public.admins enable row level security;
alter table public.properties enable row level security;

drop policy if exists "Admins can read admin list" on public.admins;
create policy "Admins can read admin list" on public.admins
for select to authenticated using (public.is_admin());

drop policy if exists "Public can read published properties" on public.properties;
create policy "Public can read published properties" on public.properties
for select to anon, authenticated using (is_published = true or public.is_admin());

drop policy if exists "Admins can insert properties" on public.properties;
create policy "Admins can insert properties" on public.properties
for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins can update properties" on public.properties;
create policy "Admins can update properties" on public.properties
for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete properties" on public.properties;
create policy "Admins can delete properties" on public.properties
for delete to authenticated using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-images','property-images',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true, file_size_limit=8388608,
allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view property images" on storage.objects;
create policy "Public can view property images" on storage.objects
for select to anon, authenticated using (bucket_id = 'property-images');

drop policy if exists "Admins can upload property images" on storage.objects;
create policy "Admins can upload property images" on storage.objects
for insert to authenticated with check (bucket_id = 'property-images' and public.is_admin());

drop policy if exists "Admins can update property images" on storage.objects;
create policy "Admins can update property images" on storage.objects
for update to authenticated using (bucket_id = 'property-images' and public.is_admin())
with check (bucket_id = 'property-images' and public.is_admin());

drop policy if exists "Admins can delete property images" on storage.objects;
create policy "Admins can delete property images" on storage.objects
for delete to authenticated using (bucket_id = 'property-images' and public.is_admin());

-- بعد از ساخت کاربر مدیر در Authentication > Users،
-- UUID همان کاربر را جایگزین کنید و دستور زیر را اجرا کنید:
-- insert into public.admins (user_id) values ('UUID-OF-ADMIN-USER');