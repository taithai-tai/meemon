-- Add Stripe-hosted PromptPay alongside the existing bank-transfer flow.
-- Existing rows keep their original behaviour through the bank_transfer default.

alter table public.orders
  add column if not exists payment_method text not null default 'bank_transfer';

alter table public.orders
  drop constraint if exists orders_payment_method_check;

alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('bank_transfer', 'stripe_promptpay'));

alter table public.orders alter column payment_account_id drop not null;
alter table public.orders alter column payment_account_snapshot drop not null;

alter table public.orders
  drop constraint if exists orders_payment_method_account_check;

alter table public.orders
  add constraint orders_payment_method_account_check check (
    (payment_method = 'bank_transfer'
      and payment_account_id is not null
      and payment_account_snapshot is not null)
    or
    (payment_method = 'stripe_promptpay'
      and payment_account_id is null
      and payment_account_snapshot is null)
  );

alter table public.payments alter column slip_attempt_id drop not null;

create table if not exists public.stripe_checkout_sessions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  stripe_session_id text unique,
  payment_intent_id text unique,
  idempotency_key text not null unique default gen_random_uuid()::text,
  checkout_url text,
  status text not null default 'creating'
    check (status in ('creating', 'open', 'complete', 'expired', 'failed')),
  amount_satang integer not null check (amount_satang > 0),
  currency text not null default 'thb' check (currency = 'thb'),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.stripe_checkout_sessions enable row level security;
revoke all on public.stripe_checkout_sessions from anon, authenticated;

create unique index if not exists stripe_checkout_one_active_per_order
  on public.stripe_checkout_sessions(order_id)
  where status in ('creating', 'open');

create index if not exists stripe_checkout_order_created_idx
  on public.stripe_checkout_sessions(order_id, created_at desc);

create table if not exists public.stripe_webhook_events (
  event_id text primary key,
  event_type text not null,
  stripe_session_id text,
  processed_at timestamptz not null default now()
);
alter table public.stripe_webhook_events enable row level security;
revoke all on public.stripe_webhook_events from anon, authenticated;

drop trigger if exists stripe_checkout_sessions_set_updated_at on public.stripe_checkout_sessions;
create trigger stripe_checkout_sessions_set_updated_at
before update on public.stripe_checkout_sessions
for each row execute function public.set_updated_at();

create or replace function public.protect_order_financial_fields()
returns trigger language plpgsql as $$
begin
  if old.subtotal_satang = 0 and old.total_satang = 0 and old.status = 'pending_payment' then
    return new;
  end if;
  if new.subtotal_satang <> old.subtotal_satang
    or new.shipping_satang <> old.shipping_satang
    or new.total_satang <> old.total_satang
    or new.payment_method <> old.payment_method
    or new.payment_account_id is distinct from old.payment_account_id
    or new.payment_account_snapshot is distinct from old.payment_account_snapshot then
    raise exception 'Order financial fields are immutable';
  end if;
  return new;
end;
$$;

create or replace function public.create_order_v2(
  p_public_token_hash text,
  p_customer jsonb,
  p_items jsonb,
  p_payment_method text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_account public.payment_accounts%rowtype;
  v_item jsonb;
  v_product public.products%rowtype;
  v_sku public.product_skus%rowtype;
  v_quantity integer;
  v_subtotal integer := 0;
  v_line_total integer;
  v_selection_key text;
  v_payment_method text := lower(trim(coalesce(p_payment_method, '')));
begin
  if v_payment_method not in ('bank_transfer', 'stripe_promptpay') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1
    or jsonb_array_length(p_items) > 50 then
    raise exception 'INVALID_CART';
  end if;

  if v_payment_method = 'bank_transfer' then
    perform pg_advisory_xact_lock(hashtext('meemon-payment-account-switch'));
    select * into v_account from public.payment_accounts where status = 'active' limit 1;
    if not found then raise exception 'PAYMENT_ACCOUNT_NOT_READY'; end if;
  end if;

  insert into public.orders (
    order_number, public_token_hash, status, full_name, phone, address,
    province, postal_code, note, subtotal_satang, shipping_satang,
    total_satang, payment_method, payment_account_id,
    payment_account_snapshot, expires_at
  ) values (
    'MM' || to_char(now() at time zone 'Asia/Bangkok', 'YYYYMMDD') || '-' ||
      lpad(nextval('public.order_number_sequence')::text, 6, '0'),
    p_public_token_hash,
    'pending_payment',
    left(trim(coalesce(p_customer->>'fullName', '')), 120),
    left(trim(coalesce(p_customer->>'phone', '')), 30),
    left(trim(coalesce(p_customer->>'address', '')), 500),
    left(trim(coalesce(p_customer->>'province', '')), 100),
    left(trim(coalesce(p_customer->>'postalCode', '')), 10),
    left(trim(coalesce(p_customer->>'note', '')), 500),
    0, 0, 0, v_payment_method,
    case when v_payment_method = 'bank_transfer' then v_account.id else null end,
    case when v_payment_method = 'bank_transfer' then jsonb_build_object(
      'bankCode', v_account.bank_code,
      'bankName', v_account.bank_name,
      'accountHolder', v_account.account_holder,
      'accountNumber', v_account.account_number
    ) else null end,
    now() + interval '100 years'
  ) returning * into v_order;

  if v_order.full_name = '' or v_order.phone = '' or v_order.address = ''
    or v_order.province = '' or v_order.postal_code !~ '^[0-9]{5}$' then
    raise exception 'INVALID_CUSTOMER';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_quantity := coalesce((v_item->>'quantity')::integer, 0);
    if v_quantity < 1 or v_quantity > 99 then raise exception 'INVALID_QUANTITY'; end if;
    v_selection_key := coalesce(v_item->>'selectionKey', '');

    select * into v_product
      from public.products
      where id = v_item->>'productId' and status = 'active';
    if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;

    select * into v_sku
      from public.product_skus
      where product_id = v_product.id
        and selection_key = v_selection_key
        and active = true
        and price_satang is not null
      for update;
    if not found then raise exception 'SKU_UNAVAILABLE'; end if;

    if v_product.track_inventory then
      if v_sku.stock_quantity is null
        or v_sku.stock_quantity - v_sku.reserved_quantity < v_quantity then
        raise exception 'OUT_OF_STOCK';
      end if;
      update public.product_skus
        set reserved_quantity = reserved_quantity + v_quantity
        where id = v_sku.id;
    end if;

    v_line_total := v_sku.price_satang * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
    insert into public.order_items (
      order_id, product_id, sku_id, product_name, sku_label, image_url,
      unit_price_satang, quantity, line_total_satang, selections
    ) values (
      v_order.id, v_product.id, v_sku.id, v_product.name, v_sku.label,
      (select image_url from public.product_images
       where product_id = v_product.id order by position limit 1),
      v_sku.price_satang, v_quantity, v_line_total,
      coalesce(v_item->'selections', '{}'::jsonb)
    );
  end loop;

  if v_subtotal < 1 then raise exception 'INVALID_CART'; end if;

  update public.orders
    set subtotal_satang = v_subtotal, total_satang = v_subtotal
    where id = v_order.id
    returning * into v_order;

  return jsonb_build_object(
    'orderId', v_order.id,
    'orderNumber', v_order.order_number,
    'totalSatang', v_order.total_satang,
    'expiresAt', v_order.expires_at,
    'paymentMethod', v_order.payment_method,
    'paymentAccount', v_order.payment_account_snapshot
  );
end;
$$;

create or replace function public.get_public_order_v1(p_public_token_hash text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'orderId', o.id,
    'orderNumber', o.order_number,
    'status', o.status,
    'totalSatang', o.total_satang,
    'expiresAt', o.expires_at,
    'paidAt', o.paid_at,
    'createdAt', o.created_at,
    'paymentMethod', o.payment_method,
    'paymentAccount', o.payment_account_snapshot,
    'shipping', jsonb_build_object(
      'fullName', o.full_name,
      'phone', o.phone,
      'address', o.address,
      'province', o.province,
      'postalCode', o.postal_code,
      'countryCode', o.country_code
    ),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', i.product_name,
        'variant', i.sku_label,
        'image', i.image_url,
        'unitPriceSatang', i.unit_price_satang,
        'quantity', i.quantity,
        'lineTotalSatang', i.line_total_satang
      ) order by i.id)
      from public.order_items i where i.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  where o.deleted_at is null
    and (
      o.public_token_hash = p_public_token_hash
      or exists (
        select 1 from public.order_access_tokens t
        where t.order_id = o.id and t.token_hash = p_public_token_hash
      )
    );
$$;

create or replace function public.lookup_orders_by_phone_v1(p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := public.normalize_thai_phone_v1(p_phone);
  v_result jsonb;
begin
  if v_phone !~ '^0[689][0-9]{8}$' then return '[]'::jsonb; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'orderNumber', o.order_number,
    'status', o.status,
    'totalSatang', o.total_satang,
    'createdAt', o.created_at,
    'paymentMethod', o.payment_method,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', i.product_name,
        'variant', i.sku_label,
        'image', i.image_url,
        'quantity', i.quantity
      ) order by i.id)
      from public.order_items i where i.order_id = o.id
    ), '[]'::jsonb)
  ) order by o.created_at desc), '[]'::jsonb)
  into v_result
  from public.orders o
  where public.normalize_thai_phone_v1(o.phone) = v_phone
    and o.deleted_at is null;

  return v_result;
end;
$$;

create or replace function public.finalize_stripe_payment_v1(
  p_event_id text,
  p_event_type text,
  p_order_id uuid,
  p_stripe_session_id text,
  p_payment_intent_id text,
  p_amount_satang integer,
  p_currency text,
  p_transaction_at timestamptz
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_existing_payment public.payments%rowtype;
  v_duplicate_status text;
begin
  if exists (select 1 from public.stripe_webhook_events where event_id = p_event_id) then
    select status into v_duplicate_status from public.orders where id = p_order_id;
    return coalesce(v_duplicate_status, 'paid');
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_method <> 'stripe_promptpay' then raise exception 'PAYMENT_METHOD_MISMATCH'; end if;
  if lower(p_currency) <> 'thb' then raise exception 'CURRENCY_MISMATCH'; end if;
  if p_amount_satang <> v_order.total_satang then raise exception 'AMOUNT_MISMATCH'; end if;
  if not exists (
    select 1 from public.stripe_checkout_sessions
    where stripe_session_id = p_stripe_session_id
      and order_id = p_order_id
      and amount_satang = p_amount_satang
      and currency = 'thb'
  ) then
    raise exception 'STRIPE_SESSION_MISMATCH';
  end if;

  select * into v_existing_payment from public.payments where order_id = p_order_id;
  if found then
    if v_existing_payment.provider <> 'stripe'
      or v_existing_payment.trans_ref <> coalesce(nullif(p_payment_intent_id, ''), p_stripe_session_id) then
      raise exception 'ORDER_ALREADY_PAID';
    end if;
  else
    if v_order.status not in ('pending_payment', 'verifying', 'verification_failed') then
      raise exception 'ORDER_NOT_PAYABLE';
    end if;

    insert into public.payments (
      order_id, slip_attempt_id, provider, trans_ref, amount_satang,
      receiver_name, receiving_bank, transaction_at
    ) values (
      p_order_id, null, 'stripe',
      coalesce(nullif(p_payment_intent_id, ''), p_stripe_session_id),
      p_amount_satang, 'Stripe PromptPay', 'PromptPay', p_transaction_at
    );

    update public.product_skus s
      set stock_quantity = s.stock_quantity - i.quantity,
          reserved_quantity = greatest(0, s.reserved_quantity - i.quantity)
    from public.order_items i, public.products p
    where i.order_id = p_order_id and i.sku_id = s.id
      and p.id = i.product_id and p.track_inventory = true;

    update public.orders set status = 'paid', paid_at = now() where id = p_order_id;
  end if;

  update public.stripe_checkout_sessions
    set status = 'complete', payment_intent_id = nullif(p_payment_intent_id, '')
    where stripe_session_id = p_stripe_session_id;

  insert into public.stripe_webhook_events(event_id, event_type, stripe_session_id)
  values (p_event_id, p_event_type, p_stripe_session_id);

  return 'paid';
end;
$$;

revoke all on function public.create_order_v2(text, jsonb, jsonb, text) from public, anon, authenticated;
revoke all on function public.finalize_stripe_payment_v1(text, text, uuid, text, text, integer, text, timestamptz) from public, anon, authenticated;
revoke all on function public.get_public_order_v1(text) from public, anon, authenticated;
revoke all on function public.lookup_orders_by_phone_v1(text) from public, anon, authenticated;
grant execute on function public.create_order_v2(text, jsonb, jsonb, text) to service_role;
grant execute on function public.finalize_stripe_payment_v1(text, text, uuid, text, text, integer, text, timestamptz) to service_role;
grant execute on function public.get_public_order_v1(text) to service_role;
grant execute on function public.lookup_orders_by_phone_v1(text) to service_role;
