import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { DonutChart } from '../../../components/DonutChart';
import { EmptyState } from '../../../components/EmptyState';
import { NumberField } from '../../../components/NumberField';
import { TextField } from '../../../components/TextField';
import { toIsoDate } from '../../../domain/dateWeek';
import { macros } from '../../../domain/macros';
import { useDomainStore } from '../../../store/domainStore';
import { useUiStore } from '../../../store/uiStore';
import { colors, spacing, typography } from '../../../theme/tokens';
import { ProfileSectionShell } from './ProfileSectionShell';

type NutritionSectionProps = { onBack: () => void };

type EntryDraft = { meal: string; calories: number | null; protein: number | null; carbs: number | null; fat: number | null };
const BLANK_DRAFT: EntryDraft = { meal: '', calories: null, protein: null, carbs: null, fat: null };

// Real content (goals editor, donut, meal log — Plan.md §11 phase 9). The
// entry draft is local component state rather than uiStore: unlike the
// always-mounted sheets, Profile sections unmount when the user navigates
// away (ProfileScreen's switch statement), so there's no scroll-preservation
// reason to lift it, and unmounting naturally clears the draft.
export function NutritionSection({ onBack }: NutritionSectionProps) {
  const nutritionGoals = useDomainStore((state) => state.nutritionGoals);
  const todayNutritionEntries = useDomainStore((state) => state.todayNutritionEntries);
  const logNutritionEntry = useDomainStore((state) => state.logNutritionEntry);
  const deleteNutritionEntry = useDomainStore((state) => state.deleteNutritionEntry);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  const [draft, setDraft] = useState<EntryDraft>(BLANK_DRAFT);

  // macros() derives its own kcal from protein/carbs/fat (Plan.md §10:
  // protein*4 + carbs*4 + fat*9) — used here only for the donut's
  // proportions. The headline "consumed" number sums each entry's own
  // logged `calories` field instead, since that's what the user actually
  // typed and may not perfectly reconcile with its macro breakdown.
  const totals = macros(todayNutritionEntries);
  const consumedCalories = todayNutritionEntries.reduce((sum, entry) => sum + entry.calories, 0);
  const consumedProtein = todayNutritionEntries.reduce((sum, entry) => sum + entry.protein, 0);
  const consumedCarbs = todayNutritionEntries.reduce((sum, entry) => sum + entry.carbs, 0);

  const canLog = draft.meal.trim().length > 0 && draft.calories !== null;

  const handleLog = async () => {
    if (!canLog) {
      return;
    }
    await logNutritionEntry({
      date: toIsoDate(new Date()),
      meal: draft.meal.trim(),
      calories: draft.calories ?? 0,
      protein: draft.protein ?? 0,
      carbs: draft.carbs ?? 0,
      fat: draft.fat ?? 0,
    });
    setDraft(BLANK_DRAFT);
  };

  return (
    <ProfileSectionShell title="Nutrition" onBack={onBack}>
      <Card style={styles.card}>
        <Text style={styles.kicker}>Today's Macros</Text>
        <View style={styles.donutRow}>
          <DonutChart
            segments={[
              { value: totals.proteinPct, color: colors.accent },
              { value: totals.carbsPct, color: colors.accentSecondary },
              { value: totals.fatPct, color: colors.outline },
            ]}
          />
          <View style={styles.donutStats}>
            <Text style={styles.statLine}>{consumedCalories.toFixed(0)} kcal</Text>
            <Text style={styles.statLineMuted}>
              {consumedProtein.toFixed(0)}g protein · {consumedCarbs.toFixed(0)}g carbs
            </Text>
          </View>
        </View>
      </Card>

      <Card style={styles.card}>
        <View style={styles.goalsHeader}>
          <Text style={styles.kicker}>Goals</Text>
          <Pressable onPress={() => setOpenSheet('goalsEditor')}>
            <Text style={styles.editGoals}>Edit Goals</Text>
          </Pressable>
        </View>
        {nutritionGoals ? (
          <Text style={styles.cardBody}>
            {consumedCalories.toFixed(0)} / {nutritionGoals.calories} kcal · {consumedProtein.toFixed(0)} / {nutritionGoals.protein}g
            protein · {consumedCarbs.toFixed(0)} / {nutritionGoals.carbs}g carbs
          </Text>
        ) : (
          <EmptyState message="No goals set yet" actionLabel="Set Goals" onAction={() => setOpenSheet('goalsEditor')} />
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Meal Log</Text>
        {todayNutritionEntries.length === 0 ? (
          <EmptyState message="No meals logged today" />
        ) : (
          todayNutritionEntries.map((entry) => (
            <View key={entry.id} style={styles.entryRow}>
              <View style={styles.entryInfo}>
                <Text style={styles.entryMeal}>{entry.meal}</Text>
                <Text style={styles.entryDetail}>
                  {entry.calories} kcal · P{entry.protein} C{entry.carbs} F{entry.fat}
                </Text>
              </View>
              <Pressable onPress={() => deleteNutritionEntry(entry.id)} hitSlop={8}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
          ))
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Log a Meal</Text>
        <TextField placeholder="Meal name" value={draft.meal} onChangeText={(meal) => setDraft((prev) => ({ ...prev, meal }))} />
        <NumberField
          label="Calories"
          placeholder="kcal"
          value={draft.calories}
          onChangeValue={(calories) => setDraft((prev) => ({ ...prev, calories }))}
        />
        <NumberField
          label="Protein (g)"
          placeholder="g protein"
          value={draft.protein}
          onChangeValue={(protein) => setDraft((prev) => ({ ...prev, protein }))}
        />
        <NumberField
          label="Carbs (g)"
          placeholder="g carbs"
          value={draft.carbs}
          onChangeValue={(carbs) => setDraft((prev) => ({ ...prev, carbs }))}
        />
        <NumberField
          label="Fat (g)"
          placeholder="g fat"
          value={draft.fat}
          onChangeValue={(fat) => setDraft((prev) => ({ ...prev, fat }))}
        />
        <Button label="Log Meal" onPress={handleLog} disabled={!canLog} />
      </Card>
    </ProfileSectionShell>
  );
}

const styles = StyleSheet.create({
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
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
  },
  donutStats: {
    gap: spacing.xxs,
  },
  statLine: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.statMedium,
    color: colors.text,
  },
  statLineMuted: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
  goalsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editGoals: {
    fontFamily: typography.family.semibold,
    fontSize: typography.bodySmall,
    color: colors.accent,
  },
  cardBody: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.text,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  entryInfo: {
    gap: spacing.xxs,
  },
  entryMeal: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  entryDetail: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
  remove: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.textFaint,
  },
});
