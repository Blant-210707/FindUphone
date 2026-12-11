CREATE TABLE IF NOT EXISTS orders (
  order_id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  amount_pennies INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'PEN',
  customer_email TEXT NOT NULL,
  customer_first_name TEXT NOT NULL DEFAULT '',
  customer_last_name TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_identity_code TEXT NOT NULL DEFAULT '',
  customer_address TEXT NOT NULL DEFAULT '',
  customer_city TEXT NOT NULL DEFAULT '',
  customer_state TEXT NOT NULL DEFAULT '',
  customer_zip_code TEXT NOT NULL DEFAULT '',
  items_json TEXT NOT NULL,
  transaction_uuid TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
