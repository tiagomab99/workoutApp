import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import type { TrainStackParamList } from '../../navigation/types';
import { DAY_LABELS } from '../../domain/constants';
import { useDomainStore } from '../../store/domainStore';
import { useUiStore } from '../../store/uiStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// today's day_index, Monday-first (0=Mon..6=Sun) to match
// mesocycle_day_programs (Plan.md §2) — JS's Date.getDay() is Sunday-first.
function todayDayIndex(): number {
  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function TrainHomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<TrainStackParamList>>();
  const mesocycle = useDomainStore((state) => state.mesocycle);
  const templates = useDomainStore((state) => state.templates);
  const dayPrograms = useDomainStore((state) => state.dayPrograms);
  const setDayProgram = useDomainStore((state) => state.setDayProgram);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);
  const goToProfileSection = useUiStore((state) => state.goToProfileSection);
  const startCheckin = useUiStore((state) => state.startCheckin);

  const assignedTemplateId = (dayIndex: number) =>
    dayPrograms.find((program) => program.day_index === dayIndex)?.template_id ?? null;

  const todayIndex = todayDayIndex();
  const todaysTemplateId = mesocycle ? assignedTemplateId(todayIndex) : null;

  // Opens the Checkin sheet instead of navigating straight to ActiveWorkout
  // — its Accept button is what actually navigates, carrying the computed
  // auto-regulation delta (Plan.md §11 phase 7 smoke test #4).
  const handleStartTodaysWorkout = () => {
    if (todaysTemplateId === null) {
      return;
    }
    startCheckin(todaysTemplateId);
  };

  const handleGoToCardio = () => {
    goToProfileSection('cardio', 'Train');
    // 'Profile' isn't a route in this nested stack — React Navigation
    // bubbles unresolved route names up to the parent tab navigator
    // (same pattern as ProfileScreen's own cross-tab navigate call).
    navigation.navigate('Profile' as never);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Train</Text>

      <Card style={styles.card}>
        {mesocycle ? (
          <>
            <Text style={styles.kicker}>{mesocycle.rir_schedule === 'strength' ? 'Strength' : 'Hypertrophy'}</Text>
            <Text style={styles.mesoName}>{mesocycle.name}</Text>
            <Text style={styles.mesoSubtitle}>
              Week {mesocycle.week} of {mesocycle.total_weeks} — {mesocycle.goal}
            </Text>
            <Button label="Edit Mesocycle" variant="secondary" onPress={() => setOpenSheet('mesocycleSetup')} />
          </>
        ) : (
          <>
            <EmptyState message="No mesocycle set up yet" />
            <Button label="New Mesocycle" onPress={() => setOpenSheet('mesocycleSetup')} />
          </>
        )}
      </Card>

      {mesocycle ? (
        <Card style={styles.card}>
          {todaysTemplateId !== null ? (
            <Button label="Start Today's Workout" onPress={handleStartTodaysWorkout} />
          ) : (
            <Text style={styles.restText}>Rest day — nothing scheduled for today.</Text>
          )}
        </Card>
      ) : null}

      <View style={styles.row}>
        <Button label="Manage Programs" variant="secondary" onPress={() => navigation.navigate('Templates')} />
        <Button label="Cardio" variant="secondary" onPress={handleGoToCardio} />
      </View>

      {mesocycle ? (
        <Card style={styles.card}>
          <Text style={styles.kicker}>This Week's Schedule</Text>
          {DAY_LABELS.map((label, dayIndex) => {
            const assigned = assignedTemplateId(dayIndex);
            return (
              <View key={label} style={styles.dayRow}>
                <Text style={styles.dayLabel}>{label}</Text>
                <View style={styles.chips}>
                  <Pressable
                    style={[styles.chip, assigned === null && styles.chipActive]}
                    onPress={() => setDayProgram(mesocycle.week, dayIndex, null)}
                  >
                    <Text style={[styles.chipLabel, assigned === null && styles.chipLabelActive]}>Rest</Text>
                  </Pressable>
                  {templates.map((template) => (
                    <Pressable
                      key={template.id}
                      style={[styles.chip, assigned === template.id && styles.chipActive]}
                      onPress={() => setDayProgram(mesocycle.week, dayIndex, template.id)}
                    >
                      <Text style={[styles.chipLabel, assigned === template.id && styles.chipLabelActive]}>
                        {template.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })}
        </Card>
      ) : null}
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
  mesoName: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.sectionTitle,
    color: colors.text,
  },
  mesoSubtitle: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textSubtle,
  },
  restText: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textFaint,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  dayRow: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  dayLabel: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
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
