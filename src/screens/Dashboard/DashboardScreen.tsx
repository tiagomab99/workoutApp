import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Sparkline } from '../../components/Sparkline';
import { weekWindow } from '../../domain/dateWeek';
import { personalRecords } from '../../domain/personalRecords';
import { trainingStreak } from '../../domain/streak';
import { useDomainStore } from '../../store/domainStore';
import { colors, spacing, typography } from '../../theme/tokens';

// Empty-state copy for "No workouts logged yet", "Log first weigh-in →",
// and "None yet" (PR) is verbatim from Plan.md's smoke-test checklist (§12
// item 1). The Recent Progress empty prompt isn't given an exact source
// string, so it's a reasonable placeholder in the same voice. The Personal
// Record card was rebuilt in phase 8 against real cross-session data (was a
// static placeholder line before exerciseResultsHistory existed).
export function DashboardScreen() {
  const recentSessions = useDomainStore((state) => state.recentSessions);
  const bodyweightEntries = useDomainStore((state) => state.bodyweightEntries);
  const exerciseResultsHistory = useDomainStore((state) => state.exerciseResultsHistory);

  const hasSessions = recentSessions.length > 0;
  const hasBodyweight = bodyweightEntries.length > 0;
  // Highest est. 1RM across every exercise ever logged (Plan.md §11 phase 8).
  const topRecord = personalRecords(exerciseResultsHistory)[0] ?? null;

  // listRecentSessions can (rarely) include more than one session on the
  // same date; dedupe before trainingStreak, which expects distinct dates.
  const distinctSessionDates = Array.from(new Set(recentSessions.map((session) => session.date)));
  const streak = trainingStreak(distinctSessionDates);

  const { start, end } = weekWindow(new Date());
  const weeklySets = recentSessions
    .filter((session) => session.date >= start && session.date <= end)
    .reduce((sum, session) => sum + session.total_sets, 0);

  const lastSession = recentSessions[0] ?? null;
  // Oldest-to-newest so the sparkline reads left-to-right.
  const setsTrend = [...recentSessions].reverse().map((session) => session.total_sets);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Dashboard</Text>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Last Workout</Text>
        {lastSession ? (
          <Text style={styles.cardBody}>
            {lastSession.date} — {lastSession.total_sets} sets, {lastSession.duration_min} min
          </Text>
        ) : (
          <EmptyState message="No workouts logged yet" />
        )}
      </Card>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.kicker}>Training Streak</Text>
          <Text style={styles.statValue}>{streak}</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.kicker}>Weekly Volume</Text>
          <Text style={styles.statValue}>{weeklySets}</Text>
        </Card>
      </View>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Recent Progress</Text>
        {hasSessions ? <Sparkline values={setsTrend} /> : <EmptyState message="Log a workout to see your progress" />}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Personal Record</Text>
        {topRecord ? (
          <Text style={styles.cardBody}>
            {topRecord.exerciseName} — {topRecord.best1RM.toFixed(1)} kg est. 1RM
          </Text>
        ) : (
          <EmptyState message="None yet" />
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Body Weight</Text>
        {hasBodyweight ? (
          <Text style={styles.cardBody}>{bodyweightEntries[0].weight} kg</Text>
        ) : (
          <EmptyState message="Log first weigh-in →" />
        )}
      </Card>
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
  statsRow: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  statCard: {
    flex: 1,
    gap: spacing.sm,
  },
  kicker: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  cardBody: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.text,
  },
  statValue: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.statLarge,
    color: colors.text,
  },
});
