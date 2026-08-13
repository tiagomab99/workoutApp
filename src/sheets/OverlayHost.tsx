import { useUiStore } from '../store/uiStore';
import { AddExerciseSheet } from './AddExerciseSheet';
import { CheckinSheet } from './CheckinSheet';
import { GoalsEditorSheet } from './GoalsEditorSheet';
import { MesocycleSetupSheet } from './MesocycleSetupSheet';
import { RestTimerOverlay } from './RestTimerOverlay';
import { TemplateBuilderSheet } from './TemplateBuilderSheet';

// Mounted as a sibling outside the tab navigator (Plan.md §5) so sheets sit
// above the tab bar regardless of the active tab. All sheets are
// always-mounted (Plan.md §9) and each derives its own visibility from
// uiStore.openSheet (or, for RestTimerOverlay, uiStore.restTimer.active)
// rather than this host conditionally rendering them — that's what avoids
// remount/scroll-reset churn when switching sheets.
export function OverlayHost() {
  const openSheet = useUiStore((state) => state.openSheet);

  return (
    <>
      <MesocycleSetupSheet visible={openSheet === 'mesocycleSetup'} />
      <TemplateBuilderSheet visible={openSheet === 'templateBuilder'} />
      <CheckinSheet visible={openSheet === 'checkin'} />
      <AddExerciseSheet visible={openSheet === 'addExercise'} />
      <GoalsEditorSheet visible={openSheet === 'goalsEditor'} />
      <RestTimerOverlay />
    </>
  );
}
