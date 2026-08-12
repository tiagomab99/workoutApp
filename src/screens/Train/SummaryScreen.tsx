import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import type { TrainStackParamList } from '../../navigation/types';
import { useDomainStore } from '../../store/domainStore';
import { useUiStore } from '../../store/uiStore';
import { colors, spacing, typography } from '../../theme/tokens';

// Reads the just-finished result from uiStore rather than route params
// (navigation/types.ts, mirrors the source design) — set by
// domainStore.finishActiveWorkout alongside clearing activeWorkoutDraft.
export function SummaryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<TrainStackParamList>>();
  const summary = useUiStore((state) => state.workoutSummary);
  const mesocycle = useDomainStore((state) => state.mesocycle);

  const handleDone = () => navigation.navigate('TrainHome');

  if (!summary) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Workout Complete</Text>
        <EmptyState message="No workout summary available." />
        <Button label="Done" onPress={handleDone} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Workout Complete</Text>

      <Card style={styles.statsCard}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{summary.totalSets}</Text>
          <Text style={styles.statLabel}>Sets</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{summary.avgRir ?? '—'}</Text>
          <Text style={styles.statLabel}>Avg RIR</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{summary.durationMin}</Text>
          <Text style={styles.statLabel}>Minutes</Text>
        </View>
      </Card>

      {mesocycle ? (
        <Text style={styles.nextWeek}>
          Next up: Week {mesocycle.week} of {mesocycle.total_weeks}
        </Text>
      ) : null}

      {summary.exercises.map((exercise) => (
        <Card key={exercise.exerciseName} style={styles.card}>
          <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
          <Text style={styles.exerciseDetail}>
            Est. 1RM: {exercise.best1RM !== null ? `${exercise.best1RM.toFixed(1)} kg` : '—'}
          </Text>
          <Text style={styles.recommendation}>{exercise.recommendation}</Text>
        </Card>
      ))}

      <Button label="Done" onPress={handleDone} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.xxl,
    gap: spacing.base,
  },
  content: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.summaryTitle,
    color: colors.text,
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  statValue: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.statMedium,
    color: colors.text,
  },
  statLabel: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  nextWeek: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textSubtle,
  },
  card: {
    gap: spacing.xxs,
  },
  exerciseName: {
    fontFamily: typography.family.semibold,
    fontSize: typography.cardTitle,
    color: colors.text,
  },
  exerciseDetail: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
  recommendation: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.accentSecondary,
  },
});
