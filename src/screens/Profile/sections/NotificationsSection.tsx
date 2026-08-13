import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/Card';
import { CheckIcon, ClockIcon, SparkleIcon } from '../../../components/icons';
import { toIsoDate } from '../../../domain/dateWeek';
import { useDomainStore } from '../../../store/domainStore';
import { colors, spacing, typography } from '../../../theme/tokens';
import { ProfileSectionShell } from './ProfileSectionShell';

type NotificationsSectionProps = { onBack: () => void };

const MS_PER_DAY = 86400000;
// Thresholds for the "needs attention" state of each computed row — chosen
// to match the adjacent stats' own cadence (weigh-ins are compared against
// a 7-day window elsewhere, Plan.md §4.5; 2 days without a session is a
// deliberately short reminder window, not tied to any streak/mesocycle math).
const WEIGH_IN_REMINDER_DAYS = 7;
const WORKOUT_REMINDER_DAYS = 2;

function daysSince(dateIso: string | null, today: string): number | null {
  return dateIso === null ? null : Math.round((Date.parse(today) - Date.parse(dateIso)) / MS_PER_DAY);
}

// Static, computed-but-not-scheduled rows (Plan.md §4.6/§11 phase 9): every
// row always renders, its subtitle driven by real session/bodyweight data.
// No OS push scheduling (expo-notifications) — explicitly deferred scope.
export function NotificationsSection({ onBack }: NotificationsSectionProps) {
  const recentSessions = useDomainStore((state) => state.recentSessions);
  const bodyweightEntries = useDomainStore((state) => state.bodyweightEntries);

  const today = toIsoDate(new Date());
  const completedToday = recentSessions.some((session) => session.date === today);

  const daysSinceWeighIn = daysSince(bodyweightEntries[0]?.date ?? null, today);
  const needsWeighIn = daysSinceWeighIn === null || daysSinceWeighIn >= WEIGH_IN_REMINDER_DAYS;

  const daysSinceSession = daysSince(recentSessions[0]?.date ?? null, today);
  const needsWorkoutReminder = daysSinceSession === null || daysSinceSession >= WORKOUT_REMINDER_DAYS;

  return (
    <ProfileSectionShell title="Notifications" onBack={onBack}>
      <Card style={styles.row}>
        <CheckIcon size={20} color={completedToday ? colors.accent : colors.textFainter} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Workout Completed</Text>
          <Text style={styles.rowSubtitle}>{completedToday ? 'Logged today' : 'No workout logged today yet'}</Text>
        </View>
      </Card>

      <Card style={styles.row}>
        <SparkleIcon size={20} color={needsWeighIn ? colors.accent : colors.textFainter} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Weigh-In Reminder</Text>
          <Text style={styles.rowSubtitle}>
            {daysSinceWeighIn === null
              ? 'Log your first weigh-in'
              : needsWeighIn
                ? `Last logged ${daysSinceWeighIn} days ago — time for a new one`
                : `Last logged ${daysSinceWeighIn} day${daysSinceWeighIn === 1 ? '' : 's'} ago`}
          </Text>
        </View>
      </Card>

      <Card style={styles.row}>
        <ClockIcon size={20} color={needsWorkoutReminder ? colors.accent : colors.textFainter} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Workout Reminder</Text>
          <Text style={styles.rowSubtitle}>
            {daysSinceSession === null
              ? 'No workouts logged yet'
              : needsWorkoutReminder
                ? `${daysSinceSession} days since your last session — you're due`
                : 'On track — keep it up'}
          </Text>
        </View>
      </Card>
    </ProfileSectionShell>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  rowText: {
    flex: 1,
    gap: spacing.xxs,
  },
  rowTitle: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  rowSubtitle: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
});
