import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const dataDirectory = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

const db = new Database(path.join(dataDirectory, 'kirana-storefront.sqlite'));
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

const schema = `
CREATE TABLE IF NOT EXISTS shops (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, shop_name TEXT NOT NULL,
  owner_name TEXT, products TEXT, hours TEXT, location TEXT, contact TEXT,
  language TEXT DEFAULT 'en', theme TEXT DEFAULT 'bazaar-sunrise',
  hero_image_url TEXT, site_features TEXT, site_pages TEXT, site_plan TEXT,
  raw_transcript TEXT, completeness_score INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY, shop_slug TEXT NOT NULL, email TEXT NOT NULL, phone TEXT,
  password_hash TEXT NOT NULL, name TEXT NOT NULL, role TEXT DEFAULT 'customer',
  status TEXT DEFAULT 'active', created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(shop_slug, email),
  FOREIGN KEY(shop_slug) REFERENCES shops(slug) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, shop_slug TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL, expires_at TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, shop_slug TEXT NOT NULL, customer_id TEXT, order_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending', items TEXT NOT NULL, total_amount REAL NOT NULL,
  payment_status TEXT DEFAULT 'pending', delivery_address TEXT, customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL, special_instructions TEXT, estimated_delivery_time TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS order_tracking (
  id TEXT PRIMARY KEY, order_id TEXT NOT NULL, status TEXT NOT NULL, message TEXT,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS appointment_slots (
  id TEXT PRIMARY KEY, shop_slug TEXT NOT NULL, date TEXT NOT NULL, time_start TEXT NOT NULL,
  time_end TEXT NOT NULL, service_type TEXT NOT NULL, provider_name TEXT,
  max_capacity INTEGER DEFAULT 1, booked_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY, shop_slug TEXT NOT NULL, slot_id TEXT NOT NULL, customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL, service_type TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed', notes TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY, shop_slug TEXT NOT NULL, customer_id TEXT, customer_name TEXT NOT NULL,
  rating INTEGER NOT NULL, title TEXT, content TEXT NOT NULL, status TEXT DEFAULT 'pending',
  helpful_count INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS admin_tasks (
  id TEXT PRIMARY KEY, shop_slug TEXT NOT NULL, task_type TEXT NOT NULL, reference_id TEXT,
  title TEXT NOT NULL, description TEXT, status TEXT DEFAULT 'pending', priority TEXT DEFAULT 'normal',
  assigned_to TEXT, due_at TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS customers_shop_email ON customers(shop_slug, email);
`;
db.exec(schema);

const jsonColumns = new Set(['products', 'site_features', 'site_pages', 'site_plan', 'items']);
const nestedRelations = {
  appointments: { table: 'appointment_slots', foreignKey: 'slot_id', relationKey: 'appointment_slots' }
};

function encodeValue(column, value) {
  if (jsonColumns.has(column) && value !== null && value !== undefined) return JSON.stringify(value);
  return value;
}

function decodeRow(row) {
  if (!row) return row;
  const result = { ...row };
  for (const column of jsonColumns) {
    if (typeof result[column] === 'string') {
      try { result[column] = JSON.parse(result[column]); } catch { /* plain text */ }
    }
  }
  return result;
}

function columnsFor(table, requested) {
  if (!requested || requested === '*') return '*';
  return requested.split(',').map((column) => column.trim()).filter((column) => !column.includes('(')).join(', ') || '*';
}

class LocalQuery {
  constructor(table) {
    this.table = table;
    this.operation = 'select';
    this.selection = '*';
    this.filters = [];
    this.orders = [];
    this.limitValue = null;
    this.singleValue = false;
    this.returnRows = false;
    this.payload = null;
  }

  select(selection = '*') { this.selection = selection; this.returnRows = true; return this; }
  eq(column, value) { this.filters.push([column, '=', value]); return this; }
  gte(column, value) { this.filters.push([column, '>=', value]); return this; }
  lte(column, value) { this.filters.push([column, '<=', value]); return this; }
  order(column, options = {}) { this.orders.push([column, options.ascending === false ? 'DESC' : 'ASC']); return this; }
  limit(value) { this.limitValue = Number(value); return this; }
  single() { this.singleValue = true; return this; }
  maybeSingle() { this.singleValue = true; this.maybeSingleValue = true; return this; }
  insert(rows) { this.operation = 'insert'; this.payload = rows; return this; }
  update(values) { this.operation = 'update'; this.payload = values; return this; }
  delete() { this.operation = 'delete'; return this; }

  buildWhere() {
    if (!this.filters.length) return { sql: '', values: [] };
    return {
      sql: ` WHERE ${this.filters.map(([column, operator]) => `"${column}" ${operator} ?`).join(' AND ')}`,
      values: this.filters.map(([, , value]) => value)
    };
  }

  execute() {
    try {
      if (this.operation === 'insert') return this.executeInsert();
      if (this.operation === 'update') return this.executeUpdate();
      if (this.operation === 'delete') return this.executeDelete();
      return this.executeSelect();
    } catch (error) {
      return { data: null, error: { message: error.message, code: error.code || 'LOCAL_DB_ERROR' } };
    }
  }

  executeInsert() {
    const rows = Array.isArray(this.payload) ? this.payload : [this.payload];
    const inserted = [];
    const columns = Object.keys(rows[0] || {});
    for (const input of rows) {
      const row = { id: crypto.randomUUID(), ...input };
      if (this.table === 'shops' && !row.slug) row.slug = crypto.randomUUID();
      const names = Object.keys(row);
      const sql = `INSERT INTO "${this.table}" (${names.map((name) => `"${name}"`).join(', ')}) VALUES (${names.map(() => '?').join(', ')})`;
      db.prepare(sql).run(names.map((name) => encodeValue(name, row[name])));
      inserted.push(decodeRow(db.prepare(`SELECT * FROM "${this.table}" WHERE id = ?`).get(row.id)));
    }
    return { data: this.singleValue ? inserted[0] : inserted, error: null };
  }

  executeUpdate() {
    const { sql: where, values } = this.buildWhere();
    const columns = Object.keys(this.payload || {});
    db.prepare(`UPDATE "${this.table}" SET ${columns.map((column) => `"${column}" = ?`).join(', ')}${where}`)
      .run([...columns.map((column) => encodeValue(column, this.payload[column])), ...values]);
    if (!this.returnRows) return { data: null, error: null };
    return this.executeSelect();
  }

  executeDelete() {
    const { sql: where, values } = this.buildWhere();
    db.prepare(`DELETE FROM "${this.table}"${where}`).run(values);
    return { data: null, error: null };
  }

  executeSelect() {
    const { sql: where, values } = this.buildWhere();
    const order = this.orders.length ? ` ORDER BY ${this.orders.map(([column, direction]) => `"${column}" ${direction}`).join(', ')}` : '';
    const limit = this.limitValue ? ` LIMIT ${this.limitValue}` : '';
    const rows = db.prepare(`SELECT ${columnsFor(this.table, this.selection)} FROM "${this.table}"${where}${order}${limit}`).all(values).map(decodeRow);
    const hydrated = rows.map((row) => this.hydrateRelation(row));
    if (this.singleValue) {
      if (!hydrated.length) return { data: null, error: this.maybeSingleValue ? null : { code: 'PGRST116', message: 'No rows found' } };
      return { data: hydrated[0], error: null };
    }
    return { data: hydrated, error: null };
  }

  hydrateRelation(row) {
    const relation = nestedRelations[this.table];
    if (relation && row.slot_id) {
      row[relation.relationKey] = decodeRow(db.prepare(`SELECT * FROM ${relation.table} WHERE id = ?`).get(row.slot_id)) || null;
    }
    return row;
  }

  then(resolve, reject) { return Promise.resolve().then(() => this.execute()).then(resolve, reject); }
}

export const supabase = {
  from(table) { return new LocalQuery(table); }
};

export { db };
