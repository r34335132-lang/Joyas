create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  role text not null default 'seller' check (role in ('admin', 'seller')),
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  sku text unique,
  barcode text,
  category text,
  material text,
  product_type text,
  purchase_price numeric(10,2) not null default 0 check (purchase_price >= 0),
  sale_price numeric(10,2) not null check (sale_price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  min_stock_level integer not null default 5 check (min_stock_level >= 0),
  supplier text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  customer_name text,
  subtotal numeric(10,2) not null default 0 check (subtotal >= 0),
  discount numeric(10,2) not null default 0 check (discount >= 0),
  total numeric(10,2) not null check (total >= 0),
  payment_method text not null check (payment_method in ('cash', 'card', 'transfer', 'mercado_pago', 'mixed')),
  payment_status text not null default 'pending' check (payment_status in ('paid', 'pending', 'cancelled', 'refunded')),
  mercado_pago_payment_id text,
  mercado_pago_status text,
  status text not null default 'pending' check (status in ('paid', 'pending', 'cancelled', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  subtotal numeric(10,2) not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  user_id uuid not null references public.profiles(id),
  sale_id uuid references public.sales(id),
  movement_type text not null check (movement_type in (
    'entry', 'exit', 'manual_adjustment', 'return', 'damaged',
    'sold', 'sale_cancelled', 'correction'
  )),
  quantity integer not null,
  previous_stock integer not null,
  new_stock integer not null check (new_stock >= 0),
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id),
  provider text,
  payment_id text unique,
  status text,
  amount numeric(10,2),
  payment_method text,
  raw_response jsonb,
  created_at timestamptz not null default now()
);

create index if not exists products_name_idx on public.products using gin (to_tsvector('spanish', name));
create index if not exists products_active_stock_idx on public.products (is_active, stock_quantity);
create index if not exists products_barcode_idx on public.products (barcode);
create index if not exists sales_user_created_idx on public.sales (user_id, created_at desc);
create index if not exists sales_status_created_idx on public.sales (status, created_at desc);
create index if not exists sale_items_sale_idx on public.sale_items (sale_id);
create index if not exists sale_items_product_idx on public.sale_items (product_id);
create index if not exists stock_movements_product_created_idx on public.stock_movements (product_id, created_at desc);
create index if not exists stock_movements_user_created_idx on public.stock_movements (user_id, created_at desc);
create index if not exists payments_sale_idx on public.payments (sale_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'seller',
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.protect_profile_security_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and coalesce(auth.role(), '') <> 'service_role' then
    new.role := old.role;
    new.is_active := old.is_active;
    new.email := old.email;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at before update on public.products
for each row execute procedure public.touch_updated_at();
drop trigger if exists sales_touch_updated_at on public.sales;
create trigger sales_touch_updated_at before update on public.sales
for each row execute procedure public.touch_updated_at();
drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles
for each row execute procedure public.touch_updated_at();
drop trigger if exists profiles_protect_security_fields on public.profiles;
create trigger profiles_protect_security_fields before update on public.profiles
for each row execute procedure public.protect_profile_security_fields();

create or replace function public.create_sale_with_items(
  p_user_id uuid,
  p_customer_name text,
  p_discount numeric,
  p_payment_method text,
  p_payment_status text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_total numeric(10,2);
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_price numeric(10,2);
  v_previous integer;
begin
  if auth.uid() is null or (auth.uid() <> p_user_id and not public.is_admin()) then
    raise exception 'No autorizado';
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'La venta no contiene productos';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::integer;
    v_price := (v_item->>'unit_price')::numeric;
    if v_quantity <= 0 then raise exception 'Cantidad inválida'; end if;
    v_subtotal := v_subtotal + (v_quantity * v_price);
  end loop;

  v_total := greatest(0, v_subtotal - coalesce(p_discount, 0));
  insert into public.sales (
    user_id, customer_name, subtotal, discount, total,
    payment_method, payment_status, status
  ) values (
    p_user_id, nullif(trim(p_customer_name), ''), v_subtotal, coalesce(p_discount, 0), v_total,
    p_payment_method, p_payment_status, p_payment_status
  ) returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid and is_active = true
    for update;

    if not found then raise exception 'Producto no disponible'; end if;
    v_quantity := (v_item->>'quantity')::integer;
    v_price := (v_item->>'unit_price')::numeric;
    if v_product.stock_quantity < v_quantity then
      raise exception 'Stock insuficiente para %', v_product.name;
    end if;

    insert into public.sale_items (sale_id, product_id, quantity, unit_price, subtotal)
    values (v_sale_id, v_product.id, v_quantity, v_price, v_quantity * v_price);

    v_previous := v_product.stock_quantity;
    update public.products set stock_quantity = stock_quantity - v_quantity where id = v_product.id;
    insert into public.stock_movements (
      product_id, user_id, sale_id, movement_type, quantity,
      previous_stock, new_stock, reason
    ) values (
      v_product.id, p_user_id, v_sale_id, 'sold', -v_quantity,
      v_previous, v_previous - v_quantity, 'Venta registrada'
    );
  end loop;
  return v_sale_id;
end;
$$;

create or replace function public.adjust_product_stock(
  p_product_id uuid,
  p_user_id uuid,
  p_quantity integer,
  p_movement_type text,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product public.products%rowtype;
  v_movement_id uuid;
begin
  if not public.is_admin() then raise exception 'Solo un administrador puede ajustar stock'; end if;
  select * into v_product from public.products where id = p_product_id for update;
  if not found then raise exception 'Producto no encontrado'; end if;
  if v_product.stock_quantity + p_quantity < 0 then raise exception 'El stock no puede quedar negativo'; end if;

  update public.products set stock_quantity = stock_quantity + p_quantity where id = p_product_id;
  insert into public.stock_movements (
    product_id, user_id, movement_type, quantity, previous_stock, new_stock, reason
  ) values (
    p_product_id, p_user_id, p_movement_type, p_quantity,
    v_product.stock_quantity, v_product.stock_quantity + p_quantity, p_reason
  ) returning id into v_movement_id;
  return v_movement_id;
end;
$$;

create or replace function public.cancel_sale(p_sale_id uuid, p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale public.sales%rowtype;
  v_item record;
  v_previous integer;
begin
  if not public.is_admin() then raise exception 'Solo un administrador puede cancelar ventas'; end if;
  select * into v_sale from public.sales where id = p_sale_id for update;
  if not found then raise exception 'Venta no encontrada'; end if;
  if v_sale.status = 'cancelled' then raise exception 'La venta ya está cancelada'; end if;

  for v_item in select * from public.sale_items where sale_id = p_sale_id
  loop
    select stock_quantity into v_previous from public.products where id = v_item.product_id for update;
    update public.products set stock_quantity = stock_quantity + v_item.quantity where id = v_item.product_id;
    insert into public.stock_movements (
      product_id, user_id, sale_id, movement_type, quantity,
      previous_stock, new_stock, reason
    ) values (
      v_item.product_id, p_user_id, p_sale_id, 'sale_cancelled', v_item.quantity,
      v_previous, v_previous + v_item.quantity, 'Cancelación de venta'
    );
  end loop;
  update public.sales set status = 'cancelled', payment_status = 'cancelled' where id = p_sale_id;
  return true;
end;
$$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.payments enable row level security;

create policy "profiles read own or admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "profiles update own or admin" on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "active users read products" on public.products for select
  using (
    public.is_admin() or (
      is_active = true and exists (
        select 1 from public.profiles where id = auth.uid() and is_active = true
      )
    )
  );
create policy "admins insert products" on public.products for insert
  with check (public.is_admin());
create policy "admins update products" on public.products for update
  using (public.is_admin()) with check (public.is_admin());
create policy "admins delete products" on public.products for delete
  using (public.is_admin());

create policy "users read allowed sales" on public.sales for select
  using (user_id = auth.uid() or public.is_admin());
create policy "users read allowed sale items" on public.sale_items for select
  using (exists (
    select 1 from public.sales s
    where s.id = sale_id and (s.user_id = auth.uid() or public.is_admin())
  ));
create policy "users read allowed movements" on public.stock_movements for select
  using (user_id = auth.uid() or public.is_admin());
create policy "users read allowed payments" on public.payments for select
  using (exists (
    select 1 from public.sales s
    where s.id = sale_id and (s.user_id = auth.uid() or public.is_admin())
  ));

grant execute on function public.create_sale_with_items(uuid,text,numeric,text,text,jsonb) to authenticated;
grant execute on function public.adjust_product_stock(uuid,uuid,integer,text,text) to authenticated;
grant execute on function public.cancel_sale(uuid,uuid) to authenticated;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

create policy "authenticated read product images" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "admins upload product images" on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "admins update product images" on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());
