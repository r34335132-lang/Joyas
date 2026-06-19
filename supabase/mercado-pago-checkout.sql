alter table public.sales add column if not exists external_reference text;
alter table public.sales add column if not exists paid_at timestamptz;
alter table public.payments add column if not exists external_reference text;
alter table public.payments add column if not exists mercado_pago_status text;
alter table public.payments add column if not exists paid_at timestamptz;

alter table public.sales drop constraint if exists sales_payment_status_check;
alter table public.sales add constraint sales_payment_status_check
  check (payment_status in ('paid', 'pending', 'rejected', 'cancelled', 'refunded'));

alter table public.sales drop constraint if exists sales_status_check;
alter table public.sales add constraint sales_status_check
  check (status in ('paid', 'pending', 'rejected', 'cancelled', 'refunded'));

create index if not exists sales_external_reference_idx on public.sales (external_reference);
create index if not exists payments_external_reference_idx on public.payments (external_reference);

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

  update public.sales set external_reference = v_sale_id::text where id = v_sale_id;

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
