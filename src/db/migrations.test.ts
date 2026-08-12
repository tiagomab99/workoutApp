import { migrations } from './migrations';

// migrations.ts is data, not executable logic here (repository/client tests
// exercise the SQL for real against the fake db) — this test only guards the
// structural contract db/client.ts's migration runner depends on.

test('versions are sequential starting at 1', () => {
  migrations.forEach((migration, index) => {
    expect(migration.version).toBe(index + 1);
  });
});

test('every migration has a non-empty name and sql body', () => {
  migrations.forEach((migration) => {
    expect(migration.name.length).toBeGreaterThan(0);
    expect(migration.sql.trim().length).toBeGreaterThan(0);
  });
});

test('the initial migration creates every table from Plan.md §2', () => {
  const { sql } = migrations[0];
  const expectedTables = [
    'mesocycle',
    'workout_templates',
    'template_exercises',
    'mesocycle_day_programs',
    'workout_sessions',
    'session_exercise_results',
    'session_sets',
    'cardio_sessions',
    'last_working_weights',
    'last_session_sets',
    'bodyweight_entries',
    'nutrition_entries',
    'nutrition_goals',
  ];
  expectedTables.forEach((table) => {
    expect(sql).toMatch(new RegExp(`CREATE TABLE ${table}\\b`));
  });
});
