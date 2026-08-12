import type { SQLiteDatabase } from 'expo-sqlite';

// Test-only stand-in for expo-sqlite's SQLiteDatabase: records calls and
// returns canned values, but never executes real SQL (see the Phase 2
// test-strategy decision — repository tests verify call order/params and
// row-mapping, not the SQL text itself).
export type FakeDb = Pick<SQLiteDatabase, 'execAsync' | 'runAsync' | 'getAllAsync' | 'getFirstAsync'>;
export type MockedFakeDb = {
  execAsync: jest.Mock;
  runAsync: jest.Mock;
  getAllAsync: jest.Mock;
  getFirstAsync: jest.Mock;
};

export function createFakeDb(): MockedFakeDb {
  return {
    execAsync: jest.fn().mockResolvedValue(undefined),
    runAsync: jest.fn().mockResolvedValue({ lastInsertRowId: 0, changes: 0 }),
    getAllAsync: jest.fn().mockResolvedValue([]),
    getFirstAsync: jest.fn().mockResolvedValue(null),
  };
}
