import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { LineChart } from '../../components/LineChart';
import { SegmentedControl } from '../../components/SegmentedControl';
import { VolumeBar } from '../../components/VolumeBar';
import { MUSCLE_GROUPS } from '../../domain/constants';
import { personalRecords } from '../../domain/personalRecords';
import { useDomainStore } from '../../store/domainStore';
import { useUiStore, type ProgressSubTab } from '../../store/uiStore';
import { colors, spacing, typography } from '../../theme/tokens';

const SUB_TAB_OPTIONS: { label: string; value: ProgressSubTab }[] = [
  { label: 'Analytics', value: 'analytics' },
  { label: 'Volume', value: 'volume' },
];

// Plan.md §11 phase 8: Analytics (workout history, personal records, a
// per-exercise 1RM trend) and Volume (this week's logged sets per muscle
// group against the MEV/MAV/MRV landmarks). All data is already loaded by
// domainStore.loadInitialData / refreshed by finishActiveWorkout, so this
// screen only reads and derives — no fetch-on-mount effect needed.
export function ProgressScreen() {
  const progressHistory = useDomainStore((state) => state.progressHistory);
  const exerciseResultsHistory = useDomainStore((state) => state.exerciseResultsHistory);
  const weeklyVolumeByMuscle = useDomainStore((state) => state.weeklyVolumeByMuscle);
  const progressSubTab = useUiStore((state) => state.progressSubTab);
  const setProgressSubTab = useUiStore((state) => state.setProgressSubTab);

  // Which exercise's 1RM trend is shown; null defers to the top personal
  // record until the user picks a different one (no effect needed — this is
  // just a render-time default, not state that needs to react to a change).
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);

  const records = personalRecords(exerciseResultsHistory);
  const trendExercise = selectedExercise ?? records[0]?.exerciseName ?? null;
  const trendValues = exerciseResultsHistory
    .filter((result) => result.exercise_name === trendExercise && result.est_1rm !== null)
    .map((result) => result.est_1rm as number);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Progress</Text>

      <SegmentedControl options={SUB_TAB_OPTIONS} value={progressSubTab} onChange={setProgressSubTab} />

      {progressSubTab === 'analytics' ? (
        <>
          <Card style={styles.card}>
            <Text style={styles.kicker}>Workout History</Text>
            {progressHistory.length === 0 ? (
              <EmptyState message="No workouts logged yet" />
            ) : (
              progressHistory.map((session) => (
                <View key={session.id} style={styles.historyRow}>
                  <Text style={styles.historyDate}>{session.date}</Text>
                  <Text style={styles.historyDetail}>
                    {session.total_sets} sets · {session.avg_rir !== null ? `${session.avg_rir.toFixed(1)} avg RIR` : '— avg RIR'} ·{' '}
                    {session.duration_min} min
                  </Text>
                </View>
              ))
            )}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.kicker}>Personal Records</Text>
            {records.length === 0 ? (
              <EmptyState message="No personal records yet" />
            ) : (
              records.map((record) => (
                <View key={record.exerciseName} style={styles.historyRow}>
                  <Text style={styles.historyDate}>{record.exerciseName}</Text>
                  <Text style={styles.historyDetail}>{record.best1RM.toFixed(1)} kg est. 1RM</Text>
                </View>
              ))
            )}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.kicker}>1RM Trend</Text>
            {records.length === 0 ? (
              <EmptyState message="Log a workout to see 1RM trends" />
            ) : (
              <>
                <View style={styles.chips}>
                  {records.map((record) => {
                    const active = record.exerciseName === trendExercise;
                    return (
                      <Pressable
                        key={record.exerciseName}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setSelectedExercise(record.exerciseName)}
                      >
                        <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{record.exerciseName}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <LineChart values={trendValues} />
              </>
            )}
          </Card>
        </>
      ) : (
        <Card style={styles.card}>
          <Text style={styles.kicker}>This Week's Volume</Text>
          {MUSCLE_GROUPS.map((muscle) => (
            <VolumeBar key={muscle} muscle={muscle} sets={weeklyVolumeByMuscle[muscle] ?? 0} />
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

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
    fontSize: typography.pageTitle,
    color: colors.text,
  },
  card: {
    gap: spacing.sm,
  },
  kicker: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  historyDate: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  historyDetail: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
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
    borderWidth: 1,
    borderColor: colors.outline,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipLabel: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textMuted,
  },
  chipLabelActive: {
    color: colors.text,
  },
});
