-- Ejecuta este archivo SOLO si ya existe una tabla orders creada con el esquema anterior.
ALTER TABLE orders ADD COLUMN customer_first_name TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_last_name TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_phone TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_identity_code TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_address TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_city TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_state TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN customer_zip_code TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
