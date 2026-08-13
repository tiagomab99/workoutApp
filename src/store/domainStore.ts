import { create } from 'zustand';
import type {
  BodyweightEntry,
  ExerciseResultHistoryRow,
  Mesocycle,
  MesocycleDayProgram,
  MesocycleInput,
  TemplateExercise,
  TemplateExerciseInput,
  WorkoutSession,
  WorkoutTemplate,
} from '../db/types';
import { applyAutoRegDelta, buildActiveDraftExercise } from '../domain/activeWorkoutDraft';
import { EXERCISE_PRESETS, muscleForExerciseName } from '../domain/constants';
import { toIsoDate, weekWindow } from '../domain/dateWeek';
import { finishWorkout } from '../domain/finishWorkout';
import { buildSessionWritePayload } from '../domain/sessionSummary';
import { weeklyVolume } from '../domain/volume';
import * as bodyweightRepository from '../repositories/bodyweightRepository';
import * as cardioRepository from '../repositories/cardioRepository';
import * as lastSessionSetsRepository from '../repositories/lastSessionSetsRepository';
import * as lastWorkingWeightsRepository from '../repositories/lastWorkingWeightsRepository';
import * as mesocycleRepository from '../repositories/mesocycleRepository';
import * as sessionRepository from '../repositories/sessionRepository';
import * as templateRepository from '../repositories/templateRepository';
import { useUiStore } from './uiStore';

// Dashboard's sparkline caps at 12 sessions (Plan.md §4.8); other screens
// needing more history re-query with their own limit rather than growing
// this default.
const RECENT_SESSIONS_LIMIT = 12;
const RECENT_BODYWEIGHT_LIMIT = 30;
// Progress > Analytics' history list caps at 30 (Plan.md §4.8) — separate
// from RECENT_SESSIONS_LIMIT since Dashboard and Progress read different
// windows of the same table.
const PROGRESS_HISTORY_LIMIT = 30;

// In-memory mirror of SQLite (Plan.md §3). Actions call a repository, then
// patch the relevant slice — screens/components call these actions, never
// repositories directly. Nutrition slices land in their own phase once the
// screens that need them exist, rather than guessing their shape now.
type DomainState = {
  mesocycle: Mesocycle | null;
  dayPrograms: MesocycleDayProgram[]; // the mesocycle's *current week* schedule
  templates: WorkoutTemplate[];
  recentSessions: WorkoutSession[]; // most recent first, capped per RECENT_SESSIONS_LIMIT
  bodyweightEntries: BodyweightEntry[]; // most recent first, capped per RECENT_BODYWEIGHT_LIMIT
  // Progress tab slices (Plan.md §11 phase 8) — kept separate from
  // recentSessions/bodyweightEntries above since they're read by a different
  // screen with a different cap/shape, not because the data differs.
  progressHistory: WorkoutSession[]; // most recent first, capped per PROGRESS_HISTORY_LIMIT
  exerciseResultsHistory: ExerciseResultHistoryRow[]; // every session's per-exercise result, oldest first
  weeklyVolumeByMuscle: Record<string, number>; // this week's logged sets per muscle group
  isLoaded: boolean;
};

type DomainActions = {
  loadInitialData: () => Promise<void>;
  createMesocycle: (input: MesocycleInput) => Promise<void>;
  updateMesocycle: (input: MesocycleInput) => Promise<void>;
  loadDayPrograms: (week: number) => Promise<void>;
  setDayProgram: (week: number, dayIndex: number, templateId: number | null) => Promise<void>;
  // Not cached in the templates slice (only summaries live there) — returned
  // directly to the caller, e.g. TemplateBuilderSheet pre-filling an edit.
  loadTemplateExercises: (templateId: number) => Promise<TemplateExercise[]>;
  createTemplate: (name: string, exercises: TemplateExerciseInput[]) => Promise<WorkoutTemplate>;
  updateTemplate: (templateId: number, name: string, exercises: TemplateExerciseInput[]) => Promise<void>;
  deleteTemplate: (templateId: number) => Promise<void>;
  // Builds uiStore.activeWorkoutDraft from the template + last_working_weights
  // (+ auto-reg delta, Plan.md §4.1/§5) and hands it to uiStore — repositories
  // are only ever called from here, never from uiStore itself, even though
  // the draft they seed is ephemeral UI state.
  startActiveWorkout: (templateId: number, checkinDelta: -1 | 0 | 1) => Promise<void>;
  // Persists the just-finished workout (session + results + sets + last-
  // working-weights + last-session-sets + optional cardio), advances the
  // mesocycle week, and stores the result in uiStore for SummaryScreen.
  finishActiveWorkout: () => Promise<void>;
};

export type DomainStore = DomainState & DomainActions;

export const initialDomainState: DomainState = {
  mesocycle: null,
  dayPrograms: [],
  templates: [],
  recentSessions: [],
  bodyweightEntries: [],
  progressHistory: [],
  exerciseResultsHistory: [],
  weeklyVolumeByMuscle: {},
  isLoaded: false,
};

// Shared by loadInitialData and finishActiveWorkout — both need the Progress
// tab's slices freshly read: at app boot, and again once a just-finished
// workout may have changed this week's volume, added a session to the
// history list, or set a new personal record (Plan.md §11 phase 8).
async function fetchProgressSlice(): Promise<
  Pick<DomainState, 'progressHistory' | 'exerciseResultsHistory' | 'weeklyVolumeByMuscle'>
> {
  const { start, end } = weekWindow(new Date());
  const [progressHistory, exerciseResultsHistory, weekSets] = await Promise.all([
    sessionRepository.listRecentSessions(PROGRESS_HISTORY_LIMIT),
    sessionRepository.listExerciseResultsHistory(),
    sessionRepository.listSessionSetsInDateRange(start, end),
  ]);
  return { progressHistory, exerciseResultsHistory, weeklyVolumeByMuscle: weeklyVolume(weekSets, muscleForExerciseName) };
}

export const useDomainStore = create<DomainStore>((set, get) => ({
  ...initialDomainState,

  loadInitialData: async () => {
    const [mesocycle, templates, recentSessions, bodyweightEntries, progressSlice] = await Promise.all([
      mesocycleRepository.getMesocycle(),
      templateRepository.listTemplates(),
      sessionRepository.listRecentSessions(RECENT_SESSIONS_LIMIT),
      bodyweightRepository.listBodyweightEntries(RECENT_BODYWEIGHT_LIMIT),
      fetchProgressSlice(),
    ]);
    const dayPrograms = mesocycle ? await mesocycleRepository.getDayPrograms(mesocycle.week) : [];
    set({ mesocycle, templates, dayPrograms, recentSessions, bodyweightEntries, ...progressSlice, isLoaded: true });
  },

  createMesocycle: async (input) => {
    // Repository already clears mesocycle_day_programs (Plan.md §2); mirror
    // that here rather than re-fetching, since we know the result.
    const mesocycle = await mesocycleRepository.createMesocycle(input);
    set({ mesocycle, dayPrograms: [] });
  },

  updateMesocycle: async (input) => {
    await mesocycleRepository.updateMesocycle(input);
    set((state) => (state.mesocycle ? { mesocycle: { ...state.mesocycle, ...input } } : state));
  },

  loadDayPrograms: async (week) => {
    const dayPrograms = await mesocycleRepository.getDayPrograms(week);
    set({ dayPrograms });
  },

  setDayProgram: async (week, dayIndex, templateId) => {
    await mesocycleRepository.setDayProgram(week, dayIndex, templateId);
    await get().loadDayPrograms(week);
  },

  loadTemplateExercises: async (templateId) => {
    const result = await templateRepository.getTemplateWithExercises(templateId);
    return result?.exercises ?? [];
  },

  createTemplate: async (name, exercises) => {
    const template = await templateRepository.createTemplate(name, exercises);
    set((state) => ({ templates: [template, ...state.templates] }));
    return template;
  },

  updateTemplate: async (templateId, name, exercises) => {
    await templateRepository.updateTemplate(templateId, name, exercises);
    const templates = await templateRepository.listTemplates();
    set({ templates });
  },

  deleteTemplate: async (templateId) => {
    await templateRepository.deleteTemplate(templateId);
    set((state) => ({ templates: state.templates.filter((template) => template.id !== templateId) }));
  },

  startActiveWorkout: async (templateId, checkinDelta) => {
    const [templateWithExercises, lastWorkingWeights] = await Promise.all([
      templateRepository.getTemplateWithExercises(templateId),
      lastWorkingWeightsRepository.getAllLastWorkingWeights(),
    ]);
    const templateExercises = templateWithExercises?.exercises ?? [];

    const exercises = applyAutoRegDelta(
      templateExercises.map((templateExercise) => {
        const preset = EXERCISE_PRESETS.find((candidate) => candidate.name === templateExercise.exercise_name);
        // Every template exercise name comes from EXERCISE_PRESETS
        // (TemplateBuilderSheet only offers presets) — this fallback is
        // defensive, not an expected path.
        return buildActiveDraftExercise({
          exerciseName: templateExercise.exercise_name,
          muscle: preset?.muscle ?? 'Chest',
          type: preset?.type ?? 'isolation',
          targetSets: templateExercise.target_sets,
          lastWorkingWeight: lastWorkingWeights[templateExercise.exercise_name] ?? null,
        });
      }),
      checkinDelta
    );

    useUiStore.getState().setActiveWorkoutDraft({
      templateId,
      startedAt: new Date().toISOString(),
      checkinDelta,
      exercises,
      cardio: null,
      lastWorkingWeights,
    });
  },

  finishActiveWorkout: async () => {
    const draft = useUiStore.getState().activeWorkoutDraft;
    const mesocycle = get().mesocycle;
    if (!draft || !mesocycle) {
      return;
    }

    const result = finishWorkout({ exercises: draft.exercises }, mesocycle);
    const finishedAt = new Date();
    const payload = buildSessionWritePayload(
      {
        templateId: draft.templateId,
        date: toIsoDate(finishedAt),
        startedAt: draft.startedAt,
        finishedAt: finishedAt.toISOString(),
        checkinDelta: draft.checkinDelta,
        exercises: draft.exercises,
      },
      result
    );

    const session = await sessionRepository.createSession(payload.session, payload.exerciseResults, payload.sets);

    const cardioWrite =
      draft.cardio && draft.cardio.durationMin !== null
        ? cardioRepository.addCardioSession({
            session_id: session.id,
            date: payload.session.date,
            type: draft.cardio.type,
            duration_min: draft.cardio.durationMin,
            avg_hr: draft.cardio.avgHr,
            distance_km: draft.cardio.distanceKm,
          })
        : Promise.resolve();

    const [, progressSlice] = await Promise.all([
      Promise.all([
        ...payload.lastWorkingWeights.map((update) =>
          lastWorkingWeightsRepository.setLastWorkingWeight(update.exerciseName, update.weight)
        ),
        ...payload.lastSessionSets.map((update) =>
          lastSessionSetsRepository.replaceLastSessionSets(update.exerciseName, update.sets)
        ),
        cardioWrite,
        mesocycleRepository.advanceWeek(result.nextMesocycleWeek),
      ]),
      // Re-reads rather than patches in place: the just-finished session can
      // shift the Progress history window, this week's per-muscle volume, and
      // personal records all at once, which is simpler to get right as one
      // fresh read than reconstructing each derivation from the write payload.
      fetchProgressSlice(),
    ]);

    set((state) => ({
      mesocycle: state.mesocycle ? { ...state.mesocycle, week: result.nextMesocycleWeek } : state.mesocycle,
      recentSessions: [session, ...state.recentSessions].slice(0, RECENT_SESSIONS_LIMIT),
      ...progressSlice,
    }));

    useUiStore.getState().setActiveWorkoutDraft(null);
    useUiStore.getState().skipRestTimer();
    useUiStore.getState().setWorkoutSummary({
      exercises: result.exercises,
      totalSets: payload.session.total_sets,
      avgRir: payload.session.avg_rir,
      durationMin: payload.session.duration_min,
      date: payload.session.date,
    });
  },
}));
