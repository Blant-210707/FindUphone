CREATE TABLE IF NOT EXISTS orders (
  order_id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  amount_pennies INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'PEN',
  customer_email TEXT NOT NULL,
  items_json TEXT NOT NULL,
  transaction_uuid TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
