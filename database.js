const Database = require('better-sqlite3');
const db = new Database('shop.db');

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  description TEXT DEFAULT '',
  price REAL NOT NULL,
  category TEXT NOT NULL,
  stock INTEGER DEFAULT 0,
  delivery_type TEXT DEFAULT 'text',
  delivery_data TEXT DEFAULT '',
  thumbnail TEXT DEFAULT '',
  active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id INTEGER,
  product_name TEXT,
  price REAL,
  quantity INTEGER DEFAULT 1,
  status TEXT DEFAULT 'pending',
  payment_method TEXT DEFAULT '',
payment_address TEXT DEFAULT '',
  payment_amount REAL DEFAULT 0,
  payment_txid TEXT DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  paid_at DATETIME,
  delivered_at DATETIME,
  expires_at DATETIME
);

CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  balance REAL DEFAULT 0,
  total_spent REAL DEFAULT 0,
  orders_count INTEGER DEFAULT 0,
  blacklisted INTEGER DEFAULT 0,
  blacklist_reason TEXT DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS carts (
  user_id TEXT PRIMARY KEY,
  items TEXT DEFAULT '[]',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT,
  user_id TEXT,
  product_name TEXT,
  rating INTEGER,
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vouchers (
  code TEXT PRIMARY KEY,
  type TEXT,
  value TEXT,
  used_by TEXT,
  used_at DATETIME,
  expires_at DATETIME
);

CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT,
  user_id TEXT,
  staff_id TEXT,
  data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
`);

module.exports = db;

