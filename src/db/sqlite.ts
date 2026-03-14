import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from "@capacitor-community/sqlite";
import { SCHEMA_SQL } from "./schema";

let sqlite: SQLiteConnection | null = null;
let db: SQLiteDBConnection | null = null;

export async function initDatabase(): Promise<SQLiteDBConnection> {
  if (db) return db;

  sqlite = new SQLiteConnection(CapacitorSQLite);

  const consistency = await sqlite.checkConnectionsConsistency();
  const isConn = (await sqlite.isConnection("tagebuch", false)).result;

  if (consistency.result && isConn) {
    db = await sqlite.retrieveConnection("tagebuch", false);
  } else {
    db = await sqlite.createConnection("tagebuch", false, "no-encryption", 1, false);
  }

  await db.open();
  await db.execute(SCHEMA_SQL);

  return db;
}

export async function getDb(): Promise<SQLiteDBConnection> {
  if (!db) return initDatabase();
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (!sqlite || !db) return;
  await sqlite.closeConnection("tagebuch", false);
  db = null;
}