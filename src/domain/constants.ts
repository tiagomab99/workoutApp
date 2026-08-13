import type { ExerciseType } from './restSeconds';

// Muscle groups, per Renaissance Periodization's current Hypertrophy App /
// Help Center volume-landmark taxonomy (14 groups, each with its own
// article) — https://help.rpstrength.com/hc/en-us/categories, e.g.
// .../Front-Delts, .../Side-Delts, .../Rear-Delts, .../Traps, .../Forearms.
// Note: RP's older book/spreadsheet era sometimes collapsed rear+side delts
// into one row; this models the current, more granular app taxonomy.
export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Front Delts'
  | 'Side Delts'
  | 'Rear Delts'
  | 'Traps'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Abs'
  | 'Quads'
  | 'Hamstrings'
  | 'Glutes'
  | 'Calves';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Front Delts',
  'Side Delts',
  'Rear Delts',
  'Traps',
  'Biceps',
  'Triceps',
  'Forearms',
  'Abs',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
];

export type BodyRegion = 'upper' | 'lower';

const LOWER_MUSCLE_GROUPS: readonly MuscleGroup[] = ['Quads', 'Hamstrings', 'Glutes', 'Calves'];

// Used by finishWorkout's progression recommendation (+2.5kg upper / +5kg
// lower, Plan.md §10) — derived from the muscle group rather than stored
// per-exercise, so the two can't drift out of sync.
export function regionForMuscle(muscle: MuscleGroup): BodyRegion {
  return LOWER_MUSCLE_GROUPS.includes(muscle) ? 'lower' : 'upper';
}

// Flat 8/16/22 sets/week for every muscle (Plan.md §1/§4) — a deliberate
// simplification of RP's real per-muscle-varying landmarks, not user-editable
// in v1.
export const VOLUME_LANDMARKS = { mev: 8, mav: 16, mrv: 22 } as const;

export type ExercisePreset = {
  name: string;
  muscle: MuscleGroup;
  type: ExerciseType;
};

// A representative, not exhaustive, exercise per common variation within
// each muscle group — standard gym exercise names/groupings, not something
// requiring a citation.
export const EXERCISE_PRESETS: ExercisePreset[] = [
  // Chest
  { name: 'Barbell Bench Press', muscle: 'Chest', type: 'compound' },
  { name: 'Incline Barbell Bench Press', muscle: 'Chest', type: 'compound' },
  { name: 'Dumbbell Bench Press', muscle: 'Chest', type: 'compound' },
  { name: 'Incline Dumbbell Press', muscle: 'Chest', type: 'compound' },
  { name: 'Dips', muscle: 'Chest', type: 'compound' },
  { name: 'Cable Fly', muscle: 'Chest', type: 'isolation' },
  { name: 'Pec Deck', muscle: 'Chest', type: 'isolation' },

  // Back
  { name: 'Deadlift', muscle: 'Back', type: 'compound' },
  { name: 'Barbell Row', muscle: 'Back', type: 'compound' },
  { name: 'Pull-Up', muscle: 'Back', type: 'compound' },
  { name: 'Lat Pulldown', muscle: 'Back', type: 'compound' },
  { name: 'Seated Cable Row', muscle: 'Back', type: 'compound' },
  { name: 'T-Bar Row', muscle: 'Back', type: 'compound' },
  { name: 'Single-Arm Dumbbell Row', muscle: 'Back', type: 'compound' },

  // Front Delts
  { name: 'Barbell Overhead Press', muscle: 'Front Delts', type: 'compound' },
  { name: 'Seated Dumbbell Shoulder Press', muscle: 'Front Delts', type: 'compound' },
  { name: 'Machine Shoulder Press', muscle: 'Front Delts', type: 'compound' },
  { name: 'Front Raise', muscle: 'Front Delts', type: 'isolation' },

  // Side Delts
  { name: 'Dumbbell Lateral Raise', muscle: 'Side Delts', type: 'isolation' },
  { name: 'Cable Lateral Raise', muscle: 'Side Delts', type: 'isolation' },
  { name: 'Machine Lateral Raise', muscle: 'Side Delts', type: 'isolation' },

  // Rear Delts
  { name: 'Reverse Pec Deck', muscle: 'Rear Delts', type: 'isolation' },
  { name: 'Face Pull', muscle: 'Rear Delts', type: 'isolation' },
  { name: 'Bent-Over Dumbbell Rear Delt Fly', muscle: 'Rear Delts', type: 'isolation' },
  { name: 'Cable Rear Delt Fly', muscle: 'Rear Delts', type: 'isolation' },

  // Traps
  { name: 'Barbell Shrug', muscle: 'Traps', type: 'isolation' },
  { name: 'Dumbbell Shrug', muscle: 'Traps', type: 'isolation' },
  { name: 'Cable Shrug', muscle: 'Traps', type: 'isolation' },

  // Biceps
  { name: 'Barbell Curl', muscle: 'Biceps', type: 'isolation' },
  { name: 'Dumbbell Curl', muscle: 'Biceps', type: 'isolation' },
  { name: 'Hammer Curl', muscle: 'Biceps', type: 'isolation' },
  { name: 'Preacher Curl', muscle: 'Biceps', type: 'isolation' },
  { name: 'Cable Curl', muscle: 'Biceps', type: 'isolation' },

  // Triceps
  { name: 'Close-Grip Bench Press', muscle: 'Triceps', type: 'compound' },
  { name: 'Triceps Pushdown', muscle: 'Triceps', type: 'isolation' },
  { name: 'Skull Crusher', muscle: 'Triceps', type: 'isolation' },
  { name: 'Overhead Triceps Extension', muscle: 'Triceps', type: 'isolation' },
  { name: 'Dumbbell Kickback', muscle: 'Triceps', type: 'isolation' },

  // Forearms
  { name: 'Wrist Curl', muscle: 'Forearms', type: 'isolation' },
  { name: 'Reverse Wrist Curl', muscle: 'Forearms', type: 'isolation' },
  { name: "Farmer's Carry", muscle: 'Forearms', type: 'isolation' },

  // Abs
  { name: 'Cable Crunch', muscle: 'Abs', type: 'isolation' },
  { name: 'Hanging Leg Raise', muscle: 'Abs', type: 'isolation' },
  { name: 'Weighted Plank', muscle: 'Abs', type: 'isolation' },
  { name: 'Ab Wheel Rollout', muscle: 'Abs', type: 'isolation' },

  // Quads
  { name: 'Barbell Back Squat', muscle: 'Quads', type: 'compound' },
  { name: 'Front Squat', muscle: 'Quads', type: 'compound' },
  { name: 'Leg Press', muscle: 'Quads', type: 'compound' },
  { name: 'Hack Squat', muscle: 'Quads', type: 'compound' },
  { name: 'Walking Lunge', muscle: 'Quads', type: 'compound' },
  { name: 'Leg Extension', muscle: 'Quads', type: 'isolation' },

  // Hamstrings
  { name: 'Romanian Deadlift', muscle: 'Hamstrings', type: 'compound' },
  { name: 'Good Morning', muscle: 'Hamstrings', type: 'compound' },
  { name: 'Lying Leg Curl', muscle: 'Hamstrings', type: 'isolation' },
  { name: 'Seated Leg Curl', muscle: 'Hamstrings', type: 'isolation' },
  { name: 'Nordic Curl', muscle: 'Hamstrings', type: 'isolation' },

  // Glutes
  { name: 'Hip Thrust', muscle: 'Glutes', type: 'compound' },
  { name: 'Barbell Glute Bridge', muscle: 'Glutes', type: 'compound' },
  { name: 'Bulgarian Split Squat', muscle: 'Glutes', type: 'compound' },
  { name: 'Cable Kickback', muscle: 'Glutes', type: 'isolation' },

  // Calves
  { name: 'Standing Calf Raise', muscle: 'Calves', type: 'isolation' },
  { name: 'Seated Calf Raise', muscle: 'Calves', type: 'isolation' },
  { name: 'Leg Press Calf Raise', muscle: 'Calves', type: 'isolation' },
];

const MUSCLE_BY_EXERCISE_NAME: Record<string, MuscleGroup> = Object.fromEntries(
  EXERCISE_PRESETS.map((preset) => [preset.name, preset.muscle])
);

// Looks up a logged set's muscle group from its exercise_name (Plan.md §11
// phase 8's weekly-volume-by-muscle breakdown) — session_sets stores the
// exercise name, not the muscle, so every volume read needs this mapping.
export function muscleForExerciseName(exerciseName: string): MuscleGroup | undefined {
  return MUSCLE_BY_EXERCISE_NAME[exerciseName];
}

export type CardioPreset = {
  name: string;
  tracksDistance: boolean;
};

export const CARDIO_PRESETS: CardioPreset[] = [
  { name: 'Running', tracksDistance: true },
  { name: 'Walking', tracksDistance: true },
  { name: 'Cycling', tracksDistance: true },
  { name: 'Swimming', tracksDistance: true },
  { name: 'Rowing', tracksDistance: true },
  { name: 'Elliptical', tracksDistance: false },
  { name: 'Stairmaster', tracksDistance: false },
  { name: 'Basketball', tracksDistance: false },
  { name: 'Soccer', tracksDistance: false },
  { name: 'Tennis', tracksDistance: false },
  { name: 'Squash', tracksDistance: false },
];

// High eccentric-loading / high-impact / change-of-direction activities —
// RP's stated interference principle (impact, eccentric load, muscle-group
// overlap, intensity/duration: https://rpstrength.com/blogs/articles/balancing-resistance-training-and-endurance)
// applied to specific modalities via general sports-science evidence on
// running's eccentric/impact loading and team/racquet sports' fatigue
// profile — this specific activity list is our extrapolation, not an
// RP-published list. 'Padel' is included even though it isn't one of the
// CARDIO_PRESETS entries (Plan.md §2: it's a cardio-log-only option).
export const HIGH_FATIGUE_CARDIO: string[] = ['Running', 'Basketball', 'Soccer', 'Tennis', 'Squash', 'Padel'];

// index 0=Mon..6=Sun, matching mesocycle_day_programs.day_index (Plan.md §2).
export const DAY_LABELS: string[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
