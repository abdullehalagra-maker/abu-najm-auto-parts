create extension if not exists pgcrypto;

create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  base_currency text not null default 'SAR' check (base_currency in ('SAR', 'YER')),
  sar_to_yer_rate numeric(12, 2) not null default 140 check (sar_to_yer_rate > 0),
  whatsapp_number text not null default '967718008966',
  updated_at timestamptz not null default now()
);

insert into public.store_settings (base_currency, sar_to_yer_rate, whatsapp_number)
select 'SAR', 140, '967718008966'
where not exists (select 1 from public.store_settings);

create table if not exists public.parts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  part_number text not null default '',
  category text not null default 'ميكانيك',
  manufacturer text not null default '',
  car_model text not null default '',
  condition text not null default 'جديد أصلي',
  price numeric(12, 2) not null default 0 check (price >= 0),
  cost_price numeric(12, 2) not null default 0 check (cost_price >= 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  min_stock_alert integer not null default 2 check (min_stock_alert >= 0),
  is_new_arrival boolean not null default false,
  image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  part_id uuid references public.parts(id) on delete set null,
  movement_type text not null check (movement_type in ('sale', 'supply')),
  quantity_delta integer not null check (quantity_delta <> 0),
  note text not null default '',
  unit_price numeric(12, 2) check (unit_price is null or unit_price >= 0),
  currency text not null default 'SAR' check (currency in ('SAR', 'YER')),
  customer_name text not null default '',
  customer_phone text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.stock_movements add column if not exists unit_price numeric(12, 2);
alter table public.stock_movements add column if not exists currency text not null default 'SAR';
alter table public.stock_movements add column if not exists customer_name text not null default '';
alter table public.stock_movements add column if not exists customer_phone text not null default '';

create table if not exists public.part_requests (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  part_name text not null,
  part_number text not null default '',
  manufacturer text not null default '',
  car_model text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists parts_created_at_idx on public.parts (created_at desc);
create index if not exists stock_movements_created_at_idx on public.stock_movements (created_at desc);
create index if not exists part_requests_created_at_idx on public.part_requests (created_at desc);
create index if not exists part_requests_customer_phone_idx on public.part_requests (customer_phone);

alter table public.store_settings enable row level security;
alter table public.parts enable row level security;
alter table public.stock_movements enable row level security;
alter table public.part_requests enable row level security;

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings" on public.store_settings for select using (true);
drop policy if exists "Authenticated users manage store settings" on public.store_settings;
create policy "Authenticated users manage store settings" on public.store_settings for all to authenticated using (true) with check (true);

drop policy if exists "Public can read parts" on public.parts;
create policy "Public can read parts" on public.parts for select using (true);
drop policy if exists "Authenticated users manage parts" on public.parts;
create policy "Authenticated users manage parts" on public.parts for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users read stock movements" on public.stock_movements;
create policy "Authenticated users read stock movements" on public.stock_movements for select to authenticated using (true);
drop policy if exists "Authenticated users record stock movements" on public.stock_movements;
create policy "Authenticated users record stock movements" on public.stock_movements for insert to authenticated with check (true);

drop policy if exists "Public can submit part requests" on public.part_requests;
create policy "Public can submit part requests" on public.part_requests for insert to anon, authenticated with check (true);
drop policy if exists "Authenticated users read part requests" on public.part_requests;
create policy "Authenticated users read part requests" on public.part_requests for select to authenticated using (true);
grant insert on public.part_requests to anon, authenticated;
grant select on public.part_requests to authenticated;

drop function if exists public.adjust_stock(uuid, integer, text, text);
create or replace function public.adjust_stock(
  p_part_id uuid,
  p_quantity_delta integer,
  p_movement_type text,
  p_note text default '',
  p_customer_name text default '',
  p_customer_phone text default ''
)
returns public.parts
language plpgsql
security invoker
set search_path = public
as $$
declare
  updated_part public.parts;
  current_currency text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_quantity_delta = 0 then
    raise exception 'Quantity change must not be zero';
  end if;
  if p_movement_type not in ('sale', 'supply')
     or (p_movement_type = 'sale' and p_quantity_delta >= 0)
     or (p_movement_type = 'supply' and p_quantity_delta <= 0) then
    raise exception 'Movement type and quantity do not match';
  end if;

  update public.parts
  set stock_qty = stock_qty + p_quantity_delta, updated_at = now()
  where id = p_part_id and stock_qty + p_quantity_delta >= 0
  returning * into updated_part;

  if not found then
    raise exception 'Part not found or insufficient stock';
  end if;

  select base_currency into current_currency
  from public.store_settings
  order by updated_at desc
  limit 1;

  insert into public.stock_movements (
    part_id, movement_type, quantity_delta, note, unit_price, currency,
    customer_name, customer_phone, created_by
  )
  values (
    p_part_id, p_movement_type, p_quantity_delta, coalesce(p_note, ''),
    case when p_movement_type = 'sale' then updated_part.price else updated_part.cost_price end,
    coalesce(current_currency, 'SAR'),
    coalesce(trim(p_customer_name), ''), coalesce(trim(p_customer_phone), ''), auth.uid()
  );

  return updated_part;
end;
$$;

grant execute on function public.adjust_stock(uuid, integer, text, text, text, text) to authenticated;

create or replace function public.update_store_settings(
  p_base_currency text,
  p_sar_to_yer_rate numeric,
  p_whatsapp_number text
)
returns public.store_settings
language plpgsql
security invoker
set search_path = public
as $$
declare
  current_settings public.store_settings;
  saved_settings public.store_settings;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_base_currency not in ('SAR', 'YER') or p_sar_to_yer_rate <= 0 then
    raise exception 'Invalid currency settings';
  end if;
  if coalesce(trim(p_whatsapp_number), '') = '' then
    raise exception 'WhatsApp number is required';
  end if;

  select * into current_settings
  from public.store_settings
  order by id
  limit 1
  for update;

  if not found then
    insert into public.store_settings (base_currency, sar_to_yer_rate, whatsapp_number)
    values (p_base_currency, p_sar_to_yer_rate, p_whatsapp_number)
    returning * into saved_settings;
    return saved_settings;
  end if;

  if current_settings.base_currency <> p_base_currency then
    if p_base_currency = 'YER' then
      update public.parts set price = price * p_sar_to_yer_rate, cost_price = cost_price * p_sar_to_yer_rate;
    else
      update public.parts set price = price / p_sar_to_yer_rate, cost_price = cost_price / p_sar_to_yer_rate;
    end if;
  end if;

  update public.store_settings
  set base_currency = p_base_currency,
      sar_to_yer_rate = p_sar_to_yer_rate,
      whatsapp_number = p_whatsapp_number,
      updated_at = now()
  where id = current_settings.id
  returning * into saved_settings;

  return saved_settings;
end;
$$;

grant execute on function public.update_store_settings(text, numeric, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('parts-images', 'parts-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880;

drop policy if exists "Public can view part images" on storage.objects;
create policy "Public can view part images" on storage.objects for select using (bucket_id = 'parts-images');
drop policy if exists "Authenticated users upload part images" on storage.objects;
create policy "Authenticated users upload part images" on storage.objects for insert to authenticated with check (bucket_id = 'parts-images');
drop policy if exists "Authenticated users update part images" on storage.objects;
create policy "Authenticated users update part images" on storage.objects for update to authenticated using (bucket_id = 'parts-images') with check (bucket_id = 'parts-images');
drop policy if exists "Authenticated users delete part images" on storage.objects;
create policy "Authenticated users delete part images" on storage.objects for delete to authenticated using (bucket_id = 'parts-images');
