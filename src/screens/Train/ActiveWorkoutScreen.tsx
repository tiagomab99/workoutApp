import { memo, useEffect } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { CheckIcon } from '../../components/icons';
import { NumberField } from '../../components/NumberField';
import type { ActiveDraftExercise } from '../../domain/activeWorkoutDraft';
import { CARDIO_PRESETS } from '../../domain/constants';
import { restSeconds } from '../../domain/restSeconds';
import { warmupSets } from '../../domain/warmup';
import type { TrainStackParamList } from '../../navigation/types';
import { useDomainStore } from '../../store/domainStore';
import { useUiStore, type UiStore } from '../../store/uiStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type ActiveWorkoutNavigation = NativeStackNavigationProp<TrainStackParamList, 'ActiveWorkout'>;
type ActiveWorkoutRoute = RouteProp<TrainStackParamList, 'ActiveWorkout'>;

// "Set History" (last session's sets shown inline, Plan.md §2's
// last_session_sets comment) is deliberately not built in phase 7 — the read
// path exists (lastSessionSetsRepository) but wiring it into this draft
// would mean a per-exercise fetch on every workout start with no smoke-test
// coverage calling for it. Revisit as phase 10 polish if wanted.
export function ActiveWorkoutScreen() {
  const navigation = useNavigation<ActiveWorkoutNavigation>();
  const route = useRoute<ActiveWorkoutRoute>();
  const { templateId, checkinDelta } = route.params;

  const startActiveWorkout = useDomainStore((state) => state.startActiveWorkout);
  const finishActiveWorkout = useDomainStore((state) => state.finishActiveWorkout);
  const draft = useUiStore((state) => state.activeWorkoutDraft);
  const updateSet = useUiStore((state) => state.updateSet);
  const addSet = useUiStore((state) => state.addSet);
  const setCardioType = useUiStore((state) => state.setCardioType);
  const updateCardioField = useUiStore((state) => state.updateCardioField);
  const startRestTimer = useUiStore((state) => state.startRestTimer);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  // Async DB read to seed the in-progress draft — no declarative alternative
  // (mirrors RootNavigator's own justified loadInitialData effect).
  useEffect(() => {
    startActiveWorkout(templateId, checkinDelta ?? 0);
  }, [templateId, checkinDelta, startActiveWorkout]);

  const handleFinish = async () => {
    await finishActiveWorkout();
    navigation.navigate('Summary');
  };

  if (!draft) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Active Workout</Text>
        <Text style={styles.loading}>Loading…</Text>
      </View>
    );
  }

  const cardio = draft.cardio;
  const cardioPreset = cardio ? CARDIO_PRESETS.find((preset) => preset.name === cardio.type) : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Active Workout</Text>

      {draft.exercises.map((exercise, exerciseIndex) => (
        <ActiveExerciseCard
          key={exercise.exerciseName}
          exercise={exercise}
          nextExerciseName={draft.exercises[exerciseIndex + 1]?.exerciseName ?? null}
          updateSet={updateSet}
          addSet={addSet}
          startRestTimer={startRestTimer}
        />
      ))}

      <Button label="Add Exercise" variant="secondary" onPress={() => setOpenSheet('addExercise')} />

      <Card style={styles.card}>
        <Text style={styles.kicker}>Cardio</Text>
        {cardio === null ? (
          <View style={styles.chips}>
            {CARDIO_PRESETS.map((preset) => (
              <Pressable key={preset.name} style={styles.chip} onPress={() => setCardioType(preset.name)}>
                <Text style={styles.chipLabel}>{preset.name}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseName}>{cardio.type}</Text>
              <Pressable onPress={() => setCardioType(null)} hitSlop={8}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
            <NumberField
              label="Duration (min)"
              value={cardio.durationMin}
              onChangeValue={(value) => updateCardioField('durationMin', value)}
            />
            <NumberField label="Avg HR" value={cardio.avgHr} onChangeValue={(value) => updateCardioField('avgHr', value)} />
            {cardioPreset?.tracksDistance ? (
              <NumberField
                label="Distance (km)"
                value={cardio.distanceKm}
                onChangeValue={(value) => updateCardioField('distanceKm', value)}
              />
            ) : null}
          </>
        )}
      </Card>

      <Button label="Finish Workout" onPress={handleFinish} />
    </ScrollView>
  );
}

type ActiveExerciseCardProps = {
  exercise: ActiveDraftExercise;
  nextExerciseName: string | null;
  updateSet: UiStore['updateSet'];
  addSet: UiStore['addSet'];
  startRestTimer: UiStore['startRestTimer'];
};

// Split out and memoized (Plan.md §11 phase 10: "avoid re-render storms in
// ActiveWorkoutScreen's per-set inputs") — uiStore.updateSet only replaces
// the touched exercise's object in the array (store/uiStore.ts), so every
// *other* exercise keeps the same object reference across a keystroke.
// React.memo turns that stable reference into a skipped re-render instead
// of the whole screen (every card, every input) re-rendering on each digit
// typed into any one field. `updateSet`/`addSet`/`startRestTimer` are
// Zustand action references, stable for the store's lifetime, so passing
// them as props doesn't defeat the memo either.
const ActiveExerciseCard = memo(function ActiveExerciseCard({
  exercise,
  nextExerciseName,
  updateSet,
  addSet,
  startRestTimer,
}: ActiveExerciseCardProps) {
  const warmupWeight = exercise.workingWeight ?? exercise.sets[0]?.weight ?? null;

  // The row's inputs already write straight into the draft on every
  // keystroke (Plan.md §9); this button's only job is the rest-timer
  // trigger, gated on the set actually being logged.
  const handleSaveSet = () => {
    startRestTimer(restSeconds(exercise.type), nextExerciseName);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.exerciseHeader}>
        <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
        {exercise.isExtra ? <Text style={styles.extraTag}>Extra</Text> : null}
      </View>

      {warmupWeight ? (
        <View style={styles.warmupBlock}>
          <Text style={styles.kicker}>Warm-up</Text>
          {warmupSets(warmupWeight).map((set, index) => (
            <Text key={index} style={styles.warmupRow}>
              {set.weight} kg × {set.reps}
            </Text>
          ))}
        </View>
      ) : null}

      <Text style={styles.kicker}>Working Sets</Text>
      {exercise.sets.map((set, setIndex) => {
        const isLogged = set.weight !== null && set.reps !== null;
        return (
          <View key={setIndex} style={styles.setRow}>
            <Text style={styles.setIndex}>{setIndex + 1}</Text>
            <View style={styles.setField}>
              <NumberField
                value={set.weight}
                onChangeValue={(value) => updateSet(exercise.exerciseName, setIndex, { weight: value })}
                placeholder="kg"
              />
            </View>
            <View style={styles.setField}>
              <NumberField
                value={set.reps}
                onChangeValue={(value) => updateSet(exercise.exerciseName, setIndex, { reps: value })}
                placeholder="reps"
              />
            </View>
            <View style={styles.setField}>
              <NumberField
                value={set.rir}
                onChangeValue={(value) => updateSet(exercise.exerciseName, setIndex, { rir: value })}
                placeholder="RIR"
              />
            </View>
            <Pressable
              disabled={!isLogged}
              onPress={handleSaveSet}
              hitSlop={8}
              accessibilityLabel={`Save set ${setIndex + 1} for ${exercise.exerciseName}`}
            >
              <CheckIcon size={20} color={isLogged ? colors.accent : colors.textFainter} />
            </Pressable>
          </View>
        );
      })}
      <Button label="Add Set" variant="secondary" onPress={() => addSet(exercise.exerciseName)} />
    </Card>
  );
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.sectionTitle,
    color: colors.text,
  },
  loading: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textFaint,
  },
  card: {
    gap: spacing.sm,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exerciseName: {
    fontFamily: typography.family.semibold,
    fontSize: typography.cardTitle,
    color: colors.text,
  },
  extraTag: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.accentSecondary,
  },
  kicker: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  warmupBlock: {
    gap: spacing.xxs,
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  warmupRow: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  setIndex: {
    width: 16,
    fontFamily: typography.family.semibold,
    fontSize: typography.bodySmall,
    color: colors.textMuted,
  },
  setField: {
    flex: 1,
  },
  remove: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.textFaint,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.none,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  chipLabel: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textMuted,
  },
});
