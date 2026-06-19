create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists branch_id uuid references public.branches(id);
alter table public.products add column if not exists branch_id uuid references public.branches(id);
alter table public.sales add column if not exists branch_id uuid references public.branches(id);
alter table public.stock_movements add column if not exists branch_id uuid references public.branches(id);

insert into public.branches (name, address, phone)
select 'Sucursal principal', 'Pendiente', null
where not exists (select 1 from public.branches);

update public.products
set branch_id = (select id from public.branches order by created_at asc limit 1)
where branch_id is null;

update public.sales
set branch_id = (select id from public.branches order by created_at asc limit 1)
where branch_id is null;

update public.stock_movements
set branch_id = (select id from public.branches order by created_at asc limit 1)
where branch_id is null;

create index if not exists branches_active_idx on public.branches (is_active, name);
create index if not exists profiles_branch_idx on public.profiles (branch_id);
create index if not exists products_branch_active_stock_idx on public.products (branch_id, is_active, stock_quantity);
create index if not exists sales_branch_created_idx on public.sales (branch_id, created_at desc);
create index if not exists stock_movements_branch_created_idx on public.stock_movements (branch_id, created_at desc);

drop trigger if exists branches_touch_updated_at on public.branches;
create trigger branches_touch_updated_at before update on public.branches
for each row execute procedure public.touch_updated_at();

create or replace function public.user_branch_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select branch_id from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.can_access_branch(p_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.profiles
    where id = auth.uid()
      and is_active = true
      and branch_id = p_branch_id
  );
$$;

alter table public.branches enable row level security;

drop policy if exists "admins manage branches" on public.branches;
drop policy if exists "users read allowed branches" on public.branches;
create policy "users read allowed branches" on public.branches for select
  using (public.is_admin() or id = public.user_branch_id());
create policy "admins insert branches" on public.branches for insert
  with check (public.is_admin());
create policy "admins update branches" on public.branches for update
  using (public.is_admin()) with check (public.is_admin());
create policy "admins delete branches" on public.branches for delete
  using (public.is_admin());

drop policy if exists "active users read products" on public.products;
create policy "active users read products" on public.products for select
  using (
    public.is_admin() or (
      is_active = true
      and branch_id = public.user_branch_id()
      and exists (select 1 from public.profiles where id = auth.uid() and is_active = true)
    )
  );

drop policy if exists "users read allowed sales" on public.sales;
create policy "users read allowed sales" on public.sales for select
  using (public.is_admin() or (user_id = auth.uid() and branch_id = public.user_branch_id()));

drop policy if exists "users read allowed sale items" on public.sale_items;
create policy "users read allowed sale items" on public.sale_items for select
  using (exists (
    select 1 from public.sales s
    where s.id = sale_id and (public.is_admin() or (s.user_id = auth.uid() and s.branch_id = public.user_branch_id()))
  ));

drop policy if exists "users read allowed movements" on public.stock_movements;
create policy "users read allowed movements" on public.stock_movements for select
  using (public.is_admin() or (user_id = auth.uid() and branch_id = public.user_branch_id()));

create or replace function public.create_sale_with_items(
  p_user_id uuid,
  p_branch_id uuid,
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

  if not public.can_access_branch(p_branch_id) then
    raise exception 'No autorizado para esta sucursal';
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'La venta no contiene productos';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::integer;
    v_price := (v_item->>'unit_price')::numeric;
    if v_quantity <= 0 then raise exception 'Cantidad invalida'; end if;
    v_subtotal := v_subtotal + (v_quantity * v_price);
  end loop;

  v_total := greatest(0, v_subtotal - coalesce(p_discount, 0));
  insert into public.sales (
    user_id, branch_id, customer_name, subtotal, discount, total,
    payment_method, payment_status, status
  ) values (
    p_user_id, p_branch_id, nullif(trim(p_customer_name), ''), v_subtotal, coalesce(p_discount, 0), v_total,
    p_payment_method, p_payment_status, p_payment_status
  ) returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
      and branch_id = p_branch_id
      and is_active = true
    for update;

    if not found then raise exception 'Producto no disponible en esta sucursal'; end if;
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
      product_id, user_id, branch_id, sale_id, movement_type, quantity,
      previous_stock, new_stock, reason
    ) values (
      v_product.id, p_user_id, p_branch_id, v_sale_id, 'sold', -v_quantity,
      v_previous, v_previous - v_quantity, 'Venta registrada'
    );
  end loop;
  return v_sale_id;
end;
$$;

create or replace function public.adjust_product_stock(
  p_product_id uuid,
  p_user_id uuid,
  p_branch_id uuid,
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
  select * into v_product from public.products where id = p_product_id and branch_id = p_branch_id for update;
  if not found then raise exception 'Producto no encontrado en esta sucursal'; end if;
  if v_product.stock_quantity + p_quantity < 0 then raise exception 'El stock no puede quedar negativo'; end if;

  update public.products set stock_quantity = stock_quantity + p_quantity where id = p_product_id;
  insert into public.stock_movements (
    product_id, user_id, branch_id, movement_type, quantity, previous_stock, new_stock, reason
  ) values (
    p_product_id, p_user_id, p_branch_id, p_movement_type, p_quantity,
    v_product.stock_quantity, v_product.stock_quantity + p_quantity, p_reason
  ) returning id into v_movement_id;
  return v_movement_id;
end;
$$;

grant execute on function public.create_sale_with_items(uuid,uuid,text,numeric,text,text,jsonb) to authenticated;
grant execute on function public.adjust_product_stock(uuid,uuid,uuid,integer,text,text) to authenticated;
