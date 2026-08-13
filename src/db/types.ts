// Row shapes mirroring the SQLite schema (Plan.md §2). One type per table;
// repositories return these, never raw query results.

export type Mesocycle = {
  id: 1;
  name: string;
  goal: string;
  week: number;
  total_weeks: number;
  deload_week: number;
  rir_schedule: 'hypertrophy' | 'strength';
  created_at: string;
  updated_at: string;
};

// Fields the caller supplies when creating/editing the mesocycle; id/timestamps
// are assigned by the repository, and `week` isn't settable here — a new
// mesocycle always starts at week 1, and thereafter only advanceWeek() moves it.
export type MesocycleInput = {
  name: string;
  goal: string;
  total_weeks: number;
  deload_week: number;
  rir_schedule: 'hypertrophy' | 'strength';
};

export type WorkoutTemplate = {
  id: number;
  name: string;
  created_at: string;
};

export type TemplateExercise = {
  id: number;
  template_id: number;
  exercise_name: string;
  target_sets: number;
  rest_seconds: number;
  position: number;
};

// Exercise row shape before it has a template_id/id (assigned on insert).
export type TemplateExerciseInput = {
  exercise_name: string;
  target_sets: number;
  rest_seconds: number;
  position: number;
};

export type TemplateWithExercises = {
  template: WorkoutTemplate;
  exercises: TemplateExercise[];
};

export type MesocycleDayProgram = {
  id: number;
  week: number;
  day_index: number; // 0=Mon..6=Sun
  template_id: number | null; // null = Rest
};

export type WorkoutSession = {
  id: number;
  date: string; // ISO 'YYYY-MM-DD'
  template_id: number | null;
  total_sets: number;
  avg_rir: number | null;
  duration_min: number;
  auto_reg_delta: -1 | 0 | 1 | null;
  created_at: string;
};

export type WorkoutSessionInput = {
  date: string;
  template_id: number | null;
  total_sets: number;
  avg_rir: number | null;
  duration_min: number;
  auto_reg_delta: -1 | 0 | 1 | null;
};

export type SessionExerciseResult = {
  id: number;
  session_id: number;
  exercise_name: string;
  est_1rm: number | null;
  action_text: string;
  sets_count: number;
  position: number;
};

export type SessionExerciseResultInput = {
  exercise_name: string;
  est_1rm: number | null;
  action_text: string;
  sets_count: number;
  position: number;
};

export type SessionSet = {
  id: number;
  session_id: number;
  exercise_name: string;
  weight: number;
  reps: number;
  rir: number | null;
  is_extra: 0 | 1;
  position: number;
};

export type SessionSetInput = {
  exercise_name: string;
  weight: number;
  reps: number;
  rir: number | null;
  is_extra: 0 | 1;
  position: number;
};

// session_sets has no date column of its own — this is the shape returned by
// queries that join it to workout_sessions for date-range filtering (e.g.
// weekly volume).
export type SessionSetWithDate = SessionSet & { date: string };

// session_exercise_results joined to workout_sessions.date, ascending by
// date — feeds Progress > Analytics' personal-records and 1RM-trend derivations
// (Plan.md §11 phase 8). Not its own table row type since nothing writes
// this shape directly.
export type ExerciseResultHistoryRow = {
  exercise_name: string;
  est_1rm: number | null;
  date: string;
};

export type SessionWithDetails = {
  session: WorkoutSession;
  exerciseResults: SessionExerciseResult[];
  sets: SessionSet[];
};

export type CardioSession = {
  id: number;
  session_id: number | null; // null = standalone (Cardio screen)
  date: string;
  type: string;
  duration_min: number;
  avg_hr: number | null;
  distance_km: number | null;
  created_at: string;
};

export type CardioSessionInput = {
  session_id: number | null;
  date: string;
  type: string;
  duration_min: number;
  avg_hr: number | null;
  distance_km: number | null;
};

export type LastWorkingWeight = {
  exercise_name: string;
  weight: number;
  updated_at: string;
};

export type LastSessionSet = {
  exercise_name: string;
  position: number;
  weight: number;
  reps: number;
  rir: number | null;
};

export type BodyweightEntry = {
  id: number;
  weight: number;
  date: string;
  created_at: string;
};

export type NutritionEntry = {
  id: number;
  date: string;
  meal: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  created_at: string;
};

export type NutritionEntryInput = {
  date: string;
  meal: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type NutritionGoals = {
  id: 1;
  calories: number;
  protein: number;
  carbs: number;
};
