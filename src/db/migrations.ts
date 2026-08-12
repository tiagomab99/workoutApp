// Versioned SQL migrations, applied in order by db/client.ts against
// `PRAGMA user_version`. Schema definitions are the source of truth from
// Plan.md §2 — keep this file and that section in sync.

export type Migration = {
  version: number;
  name: string;
  sql: string;
};

export const migrations: Migration[] = [
  {
    version: 1,
    name: '001_initial',
    sql: `
CREATE TABLE mesocycle (                       -- singleton (id=1); absent row = "no mesocycle yet"
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL, goal TEXT NOT NULL DEFAULT '',
  week INTEGER NOT NULL DEFAULT 1, total_weeks INTEGER NOT NULL, deload_week INTEGER NOT NULL,
  rir_schedule TEXT NOT NULL CHECK (rir_schedule IN ('hypertrophy','strength')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);

CREATE TABLE workout_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE template_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id INTEGER NOT NULL REFERENCES workout_templates(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,        -- matches EXERCISE_PRESETS[i].name (static constant, not its own table)
  target_sets INTEGER NOT NULL, rest_seconds INTEGER NOT NULL, position INTEGER NOT NULL
);

CREATE TABLE mesocycle_day_programs (              -- NOT scoped by mesocycle_id (singleton design)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week INTEGER NOT NULL, day_index INTEGER NOT NULL CHECK (day_index BETWEEN 0 AND 6), -- 0=Mon..6=Sun
  template_id INTEGER REFERENCES workout_templates(id) ON DELETE SET NULL,  -- NULL = Rest
  UNIQUE(week, day_index)
);
-- IMPORTANT: when "Save Mesocycle" creates a brand-new mesocycle (not editing the existing one),
-- DELETE FROM mesocycle_day_programs first — otherwise stale day-assignments from a previous,
-- now-replaced mesocycle would silently reappear (schedule isn't foreign-keyed to a mesocycle id).
-- Enforced in repositories/mesocycleRepository.ts (createMesocycle vs. updateMesocycle).

CREATE TABLE workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL,          -- ISO 'YYYY-MM-DD'
  template_id INTEGER REFERENCES workout_templates(id) ON DELETE SET NULL,
  total_sets INTEGER NOT NULL, avg_rir REAL, duration_min INTEGER NOT NULL,
  auto_reg_delta INTEGER,             -- -1 | 0 | 1, null if no checkin
  created_at TEXT NOT NULL
);
CREATE INDEX idx_sessions_date ON workout_sessions(date);

CREATE TABLE session_exercise_results (            -- snapshot at finish-time (targetRIR may change later)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL, est_1rm REAL, action_text TEXT NOT NULL,
  sets_count INTEGER NOT NULL, position INTEGER NOT NULL
);

CREATE TABLE session_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL, weight REAL NOT NULL, reps INTEGER NOT NULL, rir INTEGER,
  is_extra INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL
);
CREATE INDEX idx_session_sets_exercise ON session_sets(exercise_name);

CREATE TABLE cardio_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER REFERENCES workout_sessions(id) ON DELETE CASCADE,   -- NULL = standalone (Cardio screen)
  date TEXT NOT NULL, type TEXT NOT NULL,          -- CARDIO_PRESETS name, or 'Padel' (cardio-log-only option)
  duration_min REAL NOT NULL, avg_hr INTEGER, distance_km REAL, created_at TEXT NOT NULL
);
CREATE INDEX idx_cardio_date ON cardio_sessions(date);

CREATE TABLE last_working_weights (          -- pre-fills workingWeight when an exercise is next added
  exercise_name TEXT PRIMARY KEY, weight REAL NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE last_session_sets (             -- "Set History" shown inside the active workout card
  exercise_name TEXT NOT NULL, position INTEGER NOT NULL,
  weight REAL NOT NULL, reps INTEGER NOT NULL, rir INTEGER,
  PRIMARY KEY (exercise_name, position)
);   -- fully replaced (DELETE then INSERT) per exercise on each finishWorkout

CREATE TABLE bodyweight_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, weight REAL NOT NULL, date TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX idx_bw_date ON bodyweight_entries(date);

CREATE TABLE nutrition_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, meal TEXT NOT NULL,
  calories INTEGER NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL, fat REAL NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_nutrition_date ON nutrition_entries(date);

CREATE TABLE nutrition_goals (                -- singleton row
  id INTEGER PRIMARY KEY CHECK (id = 1), calories INTEGER NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL
);
`,
  },
];
