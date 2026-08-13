import { useEffect } from 'react';
import { BackHandler } from 'react-native';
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
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);
  const restTimerActive = useUiStore((state) => state.restTimer.active);
  const skipRestTimer = useUiStore((state) => state.skipRestTimer);

  // Android hardware back (Plan.md §5): while a sheet or the rest-timer
  // overlay is open, back closes it first instead of falling through to the
  // tab/stack navigator's own back handling. A native event subscription
  // has no declarative alternative — the one justified effect here, same as
  // RestTimerOverlay's own countdown-interval effect. The rest timer takes
  // priority since it can be showing on top of a sheet-less screen but never
  // the reverse (nothing opens a sheet while the timer overlay is up).
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (restTimerActive) {
        skipRestTimer();
        return true;
      }
      if (openSheet !== null) {
        setOpenSheet(null);
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [openSheet, restTimerActive, setOpenSheet, skipRestTimer]);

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
