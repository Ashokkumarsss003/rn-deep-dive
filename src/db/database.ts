import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let dbInstance: SQLiteDatabase | null = null;

// Each entry = one schema version. To change the schema later, APPEND a new entry.
const MIGRATIONS: string[][] = [
  [
    `CREATE TABLE IF NOT EXISTS visitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT,
      company TEXT,
      host_name TEXT NOT NULL,
      purpose TEXT NOT NULL,
      visitor_type TEXT,
      check_in_at TEXT NOT NULL,
      check_out_at TEXT,
      notes TEXT,
      photo_file TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_visitors_name ON visitors(full_name)`,
    `CREATE INDEX IF NOT EXISTS idx_visitors_mobile ON visitors(mobile)`,
  ],
  // [ `ALTER TABLE visitors ADD COLUMN badge_no TEXT` ],   // example v2
];

async function migrate(db: SQLiteDatabase) {
  const [res] = await db.executeSql('PRAGMA user_version');
  const current: number = res.rows.item(0).user_version;

  for (let v = current; v < MIGRATIONS.length; v++) {
    // all statements of one version + the version bump succeed or fail together
    await db.transaction(tx => {
      MIGRATIONS[v].forEach(sql => tx.executeSql(sql));
      tx.executeSql(`PRAGMA user_version = ${v + 1}`); // v is our own integer, not user input
    });
  }
}

export async function getDb(): Promise<SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  const db = await SQLite.openDatabase({ name: 'visitors.db', location: 'default' });
  await migrate(db);
  dbInstance = db;
  return db;
}