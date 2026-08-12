import type { NavigatorScreenParams } from '@react-navigation/native';

export type TrainStackParamList = {
  TrainHome: undefined;
  Templates: undefined;
  ActiveWorkout: { templateId: number; checkinDelta?: -1 | 0 | 1 };
  // Summary reads the just-finished result from a store rather than route
  // params (mirrors the source design) — revisited when Phase 7 builds it.
  Summary: undefined;
};

export type RootTabParamList = {
  Dashboard: undefined;
  Train: NavigatorScreenParams<TrainStackParamList> | undefined;
  Progress: undefined;
  // Never actually shown — its tabPress is intercepted to deep-link into
  // Profile's nutrition section instead (Plan.md §5).
  Nutrition: undefined;
  Profile: undefined;
};
