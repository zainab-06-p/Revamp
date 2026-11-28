create table if not exists shops (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  shop_name text not null,
  owner_name text,
  products text[],
  hours text,
  location text,
  contact text,
  language text default 'en',
  theme text default 'bazaar-sunrise',
  hero_image_url text,
  site_features text[] default '{}',
  site_pages jsonb default '[]'::jsonb,
  site_plan jsonb default '{}'::jsonb,
  raw_transcript text,
  completeness_score integer default 0,
  created_at timestamp with time zone default now()
);

alter table shops add column if not exists theme text default 'bazaar-sunrise';
alter table shops add column if not exists hero_image_url text;
alter table shops add column if not exists site_features text[] default '{}';
alter table shops add column if not exists site_pages jsonb default '[]'::jsonb;
alter table shops add column if not exists site_plan jsonb default '{}'::jsonb;

alter table shops enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'shops'
      and policyname = 'Public can read shops'
  ) then
    create policy "Public can read shops"
      on shops for select
      using (true);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'shops'
      and policyname = 'Service role can insert'
  ) then
    create policy "Service role can insert"
      on shops for insert
      with check (true);
  end if;
end $$;
