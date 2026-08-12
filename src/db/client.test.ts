import { createFakeDb } from '../test-utils/fakeDb';
import { migrateDbIfNeeded } from './client';
import { migrations } from './migrations';

const mockOpenDatabaseAsync = jest.fn();

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: (...args: unknown[]) => mockOpenDatabaseAsync(...args),
}));

describe('migrateDbIfNeeded', () => {
  test('applies every migration and sets the new version when starting from 0', async () => {
    const db = createFakeDb();
    db.getFirstAsync.mockResolvedValue({ user_version: 0 });

    await migrateDbIfNeeded(db);

    expect(db.execAsync).toHaveBeenNthCalledWith(1, migrations[0].sql);
    expect(db.execAsync).toHaveBeenLastCalledWith(`PRAGMA user_version = ${migrations[migrations.length - 1].version}`);
  });

  test('applies only migrations newer than the current version', async () => {
    const db = createFakeDb();
    db.getFirstAsync.mockResolvedValue({ user_version: migrations.length });

    await migrateDbIfNeeded(db);

    // Already at the latest version: no schema SQL and no PRAGMA write.
    expect(db.execAsync).not.toHaveBeenCalled();
  });

  test('treats a missing PRAGMA row as version 0', async () => {
    const db = createFakeDb();
    db.getFirstAsync.mockResolvedValue(null);

    await migrateDbIfNeeded(db);

    expect(db.execAsync).toHaveBeenCalledWith(migrations[0].sql);
  });
});

describe('getDb', () => {
  beforeEach(() => {
    jest.resetModules();
    mockOpenDatabaseAsync.mockReset();
  });

  test('opens the database once and migrates it before resolving', async () => {
    const db = createFakeDb();
    db.getFirstAsync.mockResolvedValue({ user_version: migrations.length });
    mockOpenDatabaseAsync.mockResolvedValue(db);

    const { getDb } = require('./client');
    const resolved = await getDb();

    expect(mockOpenDatabaseAsync).toHaveBeenCalledTimes(1);
    expect(db.getFirstAsync).toHaveBeenCalledWith('PRAGMA user_version');
    expect(resolved).toBe(db);
  });

  test('caches the opened database across repeated calls', async () => {
    const db = createFakeDb();
    db.getFirstAsync.mockResolvedValue({ user_version: migrations.length });
    mockOpenDatabaseAsync.mockResolvedValue(db);

    const { getDb } = require('./client');
    await getDb();
    await getDb();

    expect(mockOpenDatabaseAsync).toHaveBeenCalledTimes(1);
  });
});
