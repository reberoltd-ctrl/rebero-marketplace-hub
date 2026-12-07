CREATE TYPE public.order_status AS ENUM ('pending','whatsapp_contacted','confirmed','processing','shipped','delivered','cancelled');

CREATE SEQUENCE public.order_number_seq START 1001;

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  idempotency_key uuid NOT NULL UNIQUE,
  user_id uuid,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  district text NOT NULL,
  sector text NOT NULL,
  street text NOT NULL,
  instructions text,
  latitude double precision,
  longitude double precision,
  subtotal_rwf bigint NOT NULL,
  delivery_fee_rwf bigint NOT NULL DEFAULT 0,
  total_rwf bigint NOT NULL,
  status public.order_status NOT NULL DEFAULT 'pending',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  shop_id uuid,
  product_name text NOT NULL,
  shop_name text,
  condition public.product_condition NOT NULL,
  unit_price_rwf bigint NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total_rwf bigint NOT NULL
);

GRANT SELECT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
GRANT SELECT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
GRANT USAGE ON SEQUENCE public.order_number_seq TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff read orders" ON public.orders FOR SELECT TO authenticated USING ((select public.is_staff((select auth.uid()))));
CREATE POLICY "Staff update orders" ON public.orders FOR UPDATE TO authenticated USING ((select public.is_staff((select auth.uid())))) WITH CHECK ((select public.is_staff((select auth.uid()))));
CREATE POLICY "Staff read order items" ON public.order_items FOR SELECT TO authenticated USING ((select public.is_staff((select auth.uid()))));

CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX orders_status_idx ON public.orders (status, created_at DESC);
CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX order_items_product_id_idx ON public.order_items (product_id);

CREATE OR REPLACE FUNCTION public.orders_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;
CREATE TRIGGER orders_touch BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.orders_touch();

INSERT INTO public.platform_settings (key, value) VALUES
  ('order_whatsapp_number', '""'::jsonb),
  ('delivery_fee_rwf', '2000'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Public checkout config (non-private values only)
CREATE OR REPLACE FUNCTION public.checkout_config() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'whatsapp', coalesce((SELECT value #>> '{}' FROM platform_settings WHERE key='order_whatsapp_number'), ''),
    'delivery_fee_rwf', coalesce((SELECT (value #>> '{}')::bigint FROM platform_settings WHERE key='delivery_fee_rwf'), 0)
  );
$$;
GRANT EXECUTE ON FUNCTION public.checkout_config() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.place_order(
  _idempotency_key uuid, _customer_name text, _customer_phone text,
  _district text, _sector text, _street text, _instructions text,
  _latitude double precision, _longitude double precision, _items jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _existing orders%ROWTYPE;
  _order_id uuid;
  _num text;
  _sub bigint := 0;
  _fee bigint;
  _it jsonb;
  _qty int;
  _p record;
  _lines jsonb := '[]'::jsonb;
  _phone text;
BEGIN
  SELECT * INTO _existing FROM orders WHERE idempotency_key = _idempotency_key;
  IF FOUND THEN
    RETURN jsonb_build_object('order_number', _existing.order_number, 'subtotal_rwf', _existing.subtotal_rwf,
      'delivery_fee_rwf', _existing.delivery_fee_rwf, 'total_rwf', _existing.total_rwf,
      'items', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', product_name, 'condition', condition, 'unit_price_rwf', unit_price_rwf, 'quantity', quantity, 'line_total_rwf', line_total_rwf)), '[]') FROM order_items WHERE order_id = _existing.id),
      'duplicate', true);
  END IF;

  _customer_name := btrim(coalesce(_customer_name,''));
  _phone := regexp_replace(coalesce(_customer_phone,''), '[\s-]', '', 'g');
  IF length(_customer_name) < 2 OR length(_customer_name) > 100 THEN RAISE EXCEPTION 'Enter your full name'; END IF;
  IF _phone !~ '^(\+?250|0)7[2389][0-9]{7}$' THEN RAISE EXCEPTION 'Enter a valid Rwandan phone number'; END IF;
  IF length(btrim(coalesce(_district,''))) < 2 OR length(_district) > 60 THEN RAISE EXCEPTION 'Choose a district'; END IF;
  IF length(btrim(coalesce(_sector,''))) < 2 OR length(_sector) > 80 THEN RAISE EXCEPTION 'Enter your sector'; END IF;
  IF length(btrim(coalesce(_street,''))) < 2 OR length(_street) > 200 THEN RAISE EXCEPTION 'Enter a street or landmark'; END IF;
  IF _instructions IS NOT NULL AND length(_instructions) > 500 THEN RAISE EXCEPTION 'Instructions are too long'; END IF;
  IF _latitude IS NOT NULL AND (_latitude < -90 OR _latitude > 90 OR _longitude IS NULL OR _longitude < -180 OR _longitude > 180) THEN RAISE EXCEPTION 'Invalid location'; END IF;
  IF jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items) = 0 OR jsonb_array_length(_items) > 50 THEN RAISE EXCEPTION 'Your cart is empty'; END IF;

  FOR _it IN SELECT * FROM jsonb_array_elements(_items) LOOP
    _qty := (_it->>'quantity')::int;
    IF _qty IS NULL OR _qty < 1 OR _qty > 99 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
    SELECT pr.id, pr.name, pr.condition, pr.price_rwf, pr.stock, pr.shop_id, s.name AS shop_name INTO _p
      FROM products pr JOIN shops s ON s.id = pr.shop_id
      WHERE pr.id = (_it->>'product_id')::uuid AND pr.status = 'approved' AND s.status = 'approved';
    IF NOT FOUND THEN RAISE EXCEPTION 'A product in your cart is no longer available'; END IF;
    IF _p.stock < _qty THEN RAISE EXCEPTION 'Only % left of %', _p.stock, _p.name; END IF;
    _sub := _sub + _p.price_rwf * _qty;
    _lines := _lines || jsonb_build_object('product_id', _p.id, 'shop_id', _p.shop_id, 'shop_name', _p.shop_name, 'name', _p.name,
      'condition', _p.condition, 'unit_price_rwf', _p.price_rwf, 'quantity', _qty, 'line_total_rwf', _p.price_rwf * _qty);
  END LOOP;

  _fee := coalesce((SELECT (value #>> '{}')::bigint FROM platform_settings WHERE key='delivery_fee_rwf'), 0);
  _num := 'RB-' || to_char(now() AT TIME ZONE 'Africa/Kigali', 'YYMMDD') || '-' || nextval('order_number_seq');

  INSERT INTO orders (order_number, idempotency_key, user_id, customer_name, customer_phone, district, sector, street, instructions, latitude, longitude, subtotal_rwf, delivery_fee_rwf, total_rwf)
  VALUES (_num, _idempotency_key, auth.uid(), _customer_name, _phone, btrim(_district), btrim(_sector), btrim(_street), nullif(btrim(coalesce(_instructions,'')),''), _latitude, _longitude, _sub, _fee, _sub + _fee)
  RETURNING id INTO _order_id;

  INSERT INTO order_items (order_id, product_id, shop_id, product_name, shop_name, condition, unit_price_rwf, quantity, line_total_rwf)
  SELECT _order_id, (l->>'product_id')::uuid, (l->>'shop_id')::uuid, l->>'name', l->>'shop_name', (l->>'condition')::product_condition,
         (l->>'unit_price_rwf')::bigint, (l->>'quantity')::int, (l->>'line_total_rwf')::bigint
  FROM jsonb_array_elements(_lines) l;

  RETURN jsonb_build_object('order_number', _num, 'subtotal_rwf', _sub, 'delivery_fee_rwf', _fee, 'total_rwf', _sub + _fee, 'items', _lines, 'duplicate', false);
END $$;
REVOKE EXECUTE ON FUNCTION public.place_order(uuid,text,text,text,text,text,text,double precision,double precision,jsonb) FROM public;
GRANT EXECUTE ON FUNCTION public.place_order(uuid,text,text,text,text,text,text,double precision,double precision,jsonb) TO anon, authenticated;