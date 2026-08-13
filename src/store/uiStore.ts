import { create } from 'zustand';
import { autoRegulation, type AutoRegulationResult, type CheckinInput } from '../domain/autoRegulation';
import { buildActiveDraftExercise, type ActiveDraftExercise } from '../domain/activeWorkoutDraft';
import { EXERCISE_PRESETS } from '../domain/constants';
import type { DraftSet, FinishedExercise } from '../domain/finishWorkout';

// Ephemeral/session state only (Plan.md §3) — never persisted, never read
// from repositories directly except where an action seeds a draft from
// domainStore-fetched data (activeWorkoutDraft; see domainStore.startActiveWorkout).
export type ProfileSection = 'menu' | 'nutrition' | 'bodyWeight' | 'cardio' | 'notifications' | 'preferences';
// Matches RootTabParamList's route names exactly (not lowercased) so
// `navigation.navigate(profileReturnTab)` is directly type-safe with no
// mapping layer. 'Profile' is the "no deep link" sentinel: the section was
// entered from within the Profile tab itself, so going back just switches
// the section rather than switching tabs.
export type ProfileReturnTab = 'Profile' | 'Nutrition' | 'Train';
export type SheetName = 'mesocycleSetup' | 'templateBuilder' | 'checkin' | 'addExercise' | 'goalsEditor';
export type ProgressSubTab = 'analytics' | 'volume';

export type CheckinDraft = CheckinInput;
const DEFAULT_CHECKIN_DRAFT: CheckinDraft = { soreness: 2, energy: 3, sleep: 3, motivation: 3 };

export type DraftCardioEntry = {
  type: string;
  durationMin: number | null;
  avgHr: number | null;
  distanceKm: number | null;
};

export type ActiveWorkoutDraft = {
  templateId: number;
  startedAt: string; // ISO timestamp, for duration_min at finish (Plan.md §10)
  checkinDelta: -1 | 0 | 1;
  exercises: ActiveDraftExercise[];
  // A single embedded cardio entry (Plan.md §11 phase 7 smoke test logs "a
  // cardio exercise", singular) — the standalone multi-entry Cardio log
  // lives in Profile's CardioSection (phase 9), a separate screen/table read.
  cardio: DraftCardioEntry | null;
  // Cached from the same repository read that seeded the exercises, so
  // AddExerciseSheet can pre-fill a newly-added exercise's weight too
  // without a second DB round trip mid-session.
  lastWorkingWeights: Record<string, number>;
};

export type RestTimerState = {
  active: boolean;
  endAt: number | null; // ms epoch while running; null while paused/idle
  remaining: number; // seconds; authoritative only while paused
  total: number; // seconds; for the ring's fill percentage
  paused: boolean;
  nextExerciseName: string | null;
};

const initialRestTimer: RestTimerState = {
  active: false,
  endAt: null,
  remaining: 0,
  total: 0,
  paused: false,
  nextExerciseName: null,
};

// SummaryScreen reads this instead of route params (navigation/types.ts) —
// set once by domainStore.finishActiveWorkout, alongside clearing
// activeWorkoutDraft.
export type WorkoutSummary = {
  exercises: FinishedExercise[];
  totalSets: number;
  avgRir: number | null;
  durationMin: number;
  date: string;
};

const DEFAULT_EXTRA_TARGET_SETS = 3; // mirrors TemplateBuilderSheet's default for a freshly-added exercise

type UiState = {
  openSheet: SheetName | null;
  // Which template TemplateBuilderSheet is editing; null means "creating a
  // new one". Set alongside setOpenSheet('templateBuilder') by whoever opens
  // it (Templates screen), since the always-mounted sheet has no route
  // params of its own to carry this.
  templateBuilderEditingId: number | null;
  progressSubTab: ProgressSubTab;
  profileSection: ProfileSection;
  profileReturnTab: ProfileReturnTab;
  checkinDraft: CheckinDraft;
  checkinResult: AutoRegulationResult;
  // Which template Checkin is gating; set by TrainHome's "Start Today's
  // Workout" alongside startCheckin, read by CheckinSheet's Accept handler.
  checkinTemplateId: number | null;
  activeWorkoutDraft: ActiveWorkoutDraft | null;
  restTimer: RestTimerState;
  workoutSummary: WorkoutSummary | null;
};

type UiActions = {
  setOpenSheet: (name: SheetName | null) => void;
  openTemplateBuilder: (templateId: number | null) => void;
  setProgressSubTab: (tab: ProgressSubTab) => void;
  // Used by Nutrition tab's tabPress and Train Home's Cardio button
  // (Plan.md §5) to deep-link into Profile's internal section state.
  goToProfileSection: (section: ProfileSection, returnTab: ProfileReturnTab) => void;
  // Used by each Profile section's back-arrow. Always resets to the menu —
  // the caller is responsible for navigating tabs first when
  // profileReturnTab !== 'Profile' (Plan.md §5); this only resets ui state.
  exitProfileSection: () => void;

  // Resets the checkin draft to its neutral defaults, records which
  // template it's gating, and opens the sheet — called by TrainHome's
  // "Start Today's Workout" instead of navigating straight to ActiveWorkout.
  startCheckin: (templateId: number) => void;
  setCheckinField: (field: keyof CheckinDraft, value: number) => void;

  setActiveWorkoutDraft: (draft: ActiveWorkoutDraft | null) => void;
  updateSet: (exerciseName: string, setIndex: number, patch: Partial<DraftSet>) => void;
  addSet: (exerciseName: string) => void;
  // Appends an EXERCISE_PRESETS entry not already in the draft, marked
  // isExtra (Plan.md §2's session_sets.is_extra). A no-op if the preset is
  // unknown or already present.
  addExtraExercise: (exerciseName: string) => void;
  setCardioType: (type: string | null) => void;
  updateCardioField: (field: keyof Omit<DraftCardioEntry, 'type'>, value: number | null) => void;

  // Timestamp-based (Plan.md §9): `endAt` is the source of truth while
  // running, `remaining` is only authoritative while paused. tickRestTimer
  // recomputes `remaining` from Date.now() — call it from a live interval,
  // never trust a stale `remaining` while active && !paused.
  startRestTimer: (seconds: number, nextExerciseName: string | null) => void;
  pauseRestTimer: () => void;
  resumeRestTimer: () => void;
  addRestTimerSeconds: (seconds: number) => void;
  skipRestTimer: () => void;
  tickRestTimer: () => void;

  setWorkoutSummary: (summary: WorkoutSummary | null) => void;
};

export type UiStore = UiState & UiActions;

export const initialUiState: UiState = {
  openSheet: null,
  templateBuilderEditingId: null,
  progressSubTab: 'analytics',
  profileSection: 'menu',
  profileReturnTab: 'Profile',
  checkinDraft: DEFAULT_CHECKIN_DRAFT,
  checkinResult: autoRegulation(DEFAULT_CHECKIN_DRAFT),
  checkinTemplateId: null,
  activeWorkoutDraft: null,
  restTimer: initialRestTimer,
  workoutSummary: null,
};

export const useUiStore = create<UiStore>((set) => ({
  ...initialUiState,
  setOpenSheet: (name) => set({ openSheet: name }),
  openTemplateBuilder: (templateId) => set({ openSheet: 'templateBuilder', templateBuilderEditingId: templateId }),
  setProgressSubTab: (tab) => set({ progressSubTab: tab }),
  goToProfileSection: (section, returnTab) => set({ profileSection: section, profileReturnTab: returnTab }),
  exitProfileSection: () => set({ profileSection: 'menu', profileReturnTab: 'Profile' }),

  startCheckin: (templateId) =>
    set({
      checkinDraft: DEFAULT_CHECKIN_DRAFT,
      checkinResult: autoRegulation(DEFAULT_CHECKIN_DRAFT),
      checkinTemplateId: templateId,
      openSheet: 'checkin',
    }),
  setCheckinField: (field, value) =>
    set((state) => {
      const checkinDraft = { ...state.checkinDraft, [field]: value };
      return { checkinDraft, checkinResult: autoRegulation(checkinDraft) };
    }),

  setActiveWorkoutDraft: (draft) => set({ activeWorkoutDraft: draft }),

  updateSet: (exerciseName, setIndex, patch) =>
    set((state) => {
      if (!state.activeWorkoutDraft) {
        return state;
      }
      const exercises = state.activeWorkoutDraft.exercises.map((exercise) => {
        if (exercise.exerciseName !== exerciseName) {
          return exercise;
        }
        const sets = exercise.sets.map((existingSet, index) => (index === setIndex ? { ...existingSet, ...patch } : existingSet));
        return { ...exercise, sets };
      });
      return { activeWorkoutDraft: { ...state.activeWorkoutDraft, exercises } };
    }),

  addSet: (exerciseName) =>
    set((state) => {
      if (!state.activeWorkoutDraft) {
        return state;
      }
      const exercises = state.activeWorkoutDraft.exercises.map((exercise) => {
        if (exercise.exerciseName !== exerciseName) {
          return exercise;
        }
        const prefillWeight = exercise.sets[exercise.sets.length - 1]?.weight ?? exercise.workingWeight;
        return { ...exercise, sets: [...exercise.sets, { weight: prefillWeight, reps: null, rir: null }] };
      });
      return { activeWorkoutDraft: { ...state.activeWorkoutDraft, exercises } };
    }),

  addExtraExercise: (exerciseName) =>
    set((state) => {
      const draft = state.activeWorkoutDraft;
      if (!draft || draft.exercises.some((exercise) => exercise.exerciseName === exerciseName)) {
        return state;
      }
      const preset = EXERCISE_PRESETS.find((candidate) => candidate.name === exerciseName);
      if (!preset) {
        return state;
      }
      const exercise = buildActiveDraftExercise({
        exerciseName,
        muscle: preset.muscle,
        type: preset.type,
        targetSets: DEFAULT_EXTRA_TARGET_SETS,
        lastWorkingWeight: draft.lastWorkingWeights[exerciseName] ?? null,
        isExtra: true,
      });
      return { activeWorkoutDraft: { ...draft, exercises: [...draft.exercises, exercise] } };
    }),

  setCardioType: (type) =>
    set((state) => {
      if (!state.activeWorkoutDraft) {
        return state;
      }
      const cardio: DraftCardioEntry | null = type === null ? null : { type, durationMin: null, avgHr: null, distanceKm: null };
      return { activeWorkoutDraft: { ...state.activeWorkoutDraft, cardio } };
    }),

  updateCardioField: (field, value) =>
    set((state) => {
      if (!state.activeWorkoutDraft?.cardio) {
        return state;
      }
      return {
        activeWorkoutDraft: {
          ...state.activeWorkoutDraft,
          cardio: { ...state.activeWorkoutDraft.cardio, [field]: value },
        },
      };
    }),

  startRestTimer: (seconds, nextExerciseName) =>
    set({
      restTimer: {
        active: true,
        endAt: Date.now() + seconds * 1000,
        remaining: seconds,
        total: seconds,
        paused: false,
        nextExerciseName,
      },
    }),

  pauseRestTimer: () =>
    set((state) => {
      if (!state.restTimer.active || state.restTimer.paused) {
        return state;
      }
      const remaining = Math.max(0, Math.ceil(((state.restTimer.endAt ?? Date.now()) - Date.now()) / 1000));
      return { restTimer: { ...state.restTimer, paused: true, remaining, endAt: null } };
    }),

  resumeRestTimer: () =>
    set((state) => {
      if (!state.restTimer.active || !state.restTimer.paused) {
        return state;
      }
      return { restTimer: { ...state.restTimer, paused: false, endAt: Date.now() + state.restTimer.remaining * 1000 } };
    }),

  addRestTimerSeconds: (seconds) =>
    set((state) => {
      if (!state.restTimer.active) {
        return state;
      }
      const total = state.restTimer.total + seconds;
      if (state.restTimer.paused) {
        return { restTimer: { ...state.restTimer, total, remaining: state.restTimer.remaining + seconds } };
      }
      const endAt = (state.restTimer.endAt ?? Date.now()) + seconds * 1000;
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      return { restTimer: { ...state.restTimer, total, endAt, remaining } };
    }),

  skipRestTimer: () => set({ restTimer: initialRestTimer }),

  tickRestTimer: () =>
    set((state) => {
      if (!state.restTimer.active || state.restTimer.paused || state.restTimer.endAt === null) {
        return state;
      }
      const remaining = Math.max(0, Math.ceil((state.restTimer.endAt - Date.now()) / 1000));
      if (remaining <= 0) {
        return { restTimer: initialRestTimer };
      }
      return { restTimer: { ...state.restTimer, remaining } };
    }),

  setWorkoutSummary: (summary) => set({ workoutSummary: summary }),
}));
