-- Campanha Ônix: estrutura inicial isolada do Sócio Desbravador.
-- Aplicada no projeto cqyvlwaupnuzduyjiasd em 07/12/2026 UTC.

create table public.campaign_staff (
  user_id uuid primary key references auth.users(id) on delete restrict,
  full_name text not null,
  role text not null default 'operator' check (role in ('admin','manager','preparation','delivery','operator')),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft','open','closed','processing','completed','cancelled')),
  is_published boolean not null default false,
  opens_at timestamptz,
  closes_at timestamptz,
  pickup_address text,
  pickup_instructions text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (closes_at is null or opens_at is null or closes_at > opens_at)
);
create index campaigns_status_idx on public.campaigns(status, is_published);

create table public.campaign_products (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null,
  description text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, name)
);
create index campaign_products_campaign_idx on public.campaign_products(campaign_id, is_active, display_order);

create table public.campaign_orders (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete restrict,
  order_number bigint generated always as identity unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  fulfillment_method text not null check (fulfillment_method in ('delivery','pickup')),
  delivery_address text,
  delivery_complement text,
  delivery_neighborhood text,
  delivery_city text,
  delivery_reference text,
  notes text,
  status text not null default 'received' check (status in ('received','confirmed','preparing','ready','out_for_delivery','delivered','picked_up','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','refunded','not_required')),
  total_amount numeric(12,2) not null default 0 check (total_amount >= 0),
  source text not null default 'public' check (source in ('public','manual')),
  created_by uuid references auth.users(id) on delete set null,
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (fulfillment_method = 'pickup' and delivery_address is null)
    or (fulfillment_method = 'delivery' and delivery_address is not null)
  )
);
create index campaign_orders_campaign_status_idx on public.campaign_orders(campaign_id, status, created_at);
create index campaign_orders_fulfillment_idx on public.campaign_orders(campaign_id, fulfillment_method, status);

create table public.campaign_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.campaign_orders(id) on delete cascade,
  product_id uuid references public.campaign_products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) generated always as (quantity * unit_price) stored,
  created_at timestamptz not null default now()
);
create index campaign_order_items_order_idx on public.campaign_order_items(order_id);

create table public.campaign_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.campaign_orders(id) on delete cascade,
  event_type text not null,
  description text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index campaign_order_events_order_idx on public.campaign_order_events(order_id, created_at);

create or replace function public.is_campaign_staff(allowed_roles text[] default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaign_staff s
    where s.user_id = (select auth.uid())
      and s.is_active = true
      and (allowed_roles is null or s.role = any(allowed_roles))
  );
$$;
revoke all on function public.is_campaign_staff(text[]) from public, anon;
grant execute on function public.is_campaign_staff(text[]) to authenticated;

alter table public.campaign_staff enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_products enable row level security;
alter table public.campaign_orders enable row level security;
alter table public.campaign_order_items enable row level security;
alter table public.campaign_order_events enable row level security;

create policy campaign_staff_read_self_or_admin on public.campaign_staff
for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_campaign_staff(array['admin'])));
create policy campaign_staff_admin_manage on public.campaign_staff
for all to authenticated
using ((select public.is_campaign_staff(array['admin'])))
with check ((select public.is_campaign_staff(array['admin'])));

create policy campaigns_staff_all on public.campaigns
for all to authenticated
using ((select public.is_campaign_staff(array['admin','manager','operator'])))
with check ((select public.is_campaign_staff(array['admin','manager','operator'])));

create policy campaign_products_staff_all on public.campaign_products
for all to authenticated
using ((select public.is_campaign_staff(array['admin','manager','operator'])))
with check ((select public.is_campaign_staff(array['admin','manager','operator'])));

create policy campaign_orders_staff_read on public.campaign_orders
for select to authenticated
using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));
create policy campaign_orders_staff_insert on public.campaign_orders
for insert to authenticated
with check ((select public.is_campaign_staff(array['admin','manager','operator'])));
create policy campaign_orders_staff_update on public.campaign_orders
for update to authenticated
using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])))
with check ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));
create policy campaign_orders_admin_delete on public.campaign_orders
for delete to authenticated
using ((select public.is_campaign_staff(array['admin'])));

create policy campaign_order_items_staff_all on public.campaign_order_items
for all to authenticated
using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])))
with check ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));

create policy campaign_order_events_staff_read on public.campaign_order_events
for select to authenticated
using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));
create policy campaign_order_events_staff_insert on public.campaign_order_events
for insert to authenticated
with check ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));

grant select, insert, update, delete on public.campaign_staff, public.campaigns, public.campaign_products, public.campaign_orders, public.campaign_order_items, public.campaign_order_events to authenticated;
grant usage, select on all sequences in schema public to authenticated;
