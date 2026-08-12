import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { migrations } from './migrations';

const DATABASE_NAME = 'workoutapp.db';

// The subset of SQLiteDatabase the migration runner needs — kept narrow so
// db/client.test.ts can pass a hand-rolled fake instead of a real native db.
export type MigratableDb = Pick<SQLiteDatabase, 'execAsync' | 'getFirstAsync'>;

let dbPromise: Promise<SQLiteDatabase> | null = null;

// Opens the (singleton) app database once per process and runs pending
// migrations before handing it out, so every caller always sees an
// up-to-date schema without re-checking PRAGMA user_version itself.
export function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openDatabaseAsync(DATABASE_NAME).then(async (db) => {
      await migrateDbIfNeeded(db);
      return db;
    });
  }
  return dbPromise;
}

export async function migrateDbIfNeeded(db: MigratableDb): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const startingVersion = row?.user_version ?? 0;
  let version = startingVersion;

  for (const migration of migrations) {
    if (migration.version <= version) {
      continue;
    }
    await db.execAsync(migration.sql);
    version = migration.version;
  }

  if (version !== startingVersion) {
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
