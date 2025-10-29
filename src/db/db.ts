import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb() {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync('shopping.db');
  await _db.execAsync('PRAGMA foreign_keys = ON;');
  return _db;
}

export async function runAsync<T = any>(
  sql: string,
  params: any[] = []
): Promise<{ rows: T[]; rowsAffected: number; insertId?: number }> {
  const db = await getDb();
  const first = sql.trim().split(/\s+/)[0]?.toUpperCase();

  if (first === 'SELECT' || first === 'PRAGMA') {
    const rows = (await db.getAllAsync<T>(sql, params)) ?? [];
    return { rows, rowsAffected: rows.length };
  }

  const res = await db.runAsync(sql, params);
  return {
    rows: [] as T[],
    rowsAffected: res.changes ?? 0,
    insertId: res.lastInsertRowId,
  };
}

export async function withTx<T>(fn: (db: SQLite.SQLiteDatabase) => Promise<T>) {
  const db = await getDb();
  // @ts-ignore
  return db.withTransactionAsync ? db.withTransactionAsync(() => fn(db)) : fn(db);
}

export async function initDb() {
  await runAsync(`
    CREATE TABLE IF NOT EXISTS products(
      product_id TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      price      REAL NOT NULL CHECK(price>=0),
      stock      INTEGER NOT NULL CHECK(stock>=0)
    );
  `);

  await runAsync(`
    CREATE TABLE IF NOT EXISTS cart_items(
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      qty        INTEGER NOT NULL CHECK(qty>0),
      UNIQUE(product_id),
      FOREIGN KEY(product_id) REFERENCES products(product_id)
    );
  `);
}

export async function closeDb() {
  if (_db && 'closeAsync' in _db && typeof (_db as any).closeAsync === 'function') {
    await (_db as any).closeAsync();
  }
  _db = null;
}
