import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { EmptyState } from '../../../components/EmptyState';
import { LineChart } from '../../../components/LineChart';
import { NumberField } from '../../../components/NumberField';
import { bodyweightStats } from '../../../domain/bodyweight';
import { toIsoDate } from '../../../domain/dateWeek';
import { useDomainStore } from '../../../store/domainStore';
import { colors, spacing, typography } from '../../../theme/tokens';
import { ProfileSectionShell } from './ProfileSectionShell';

type BodyWeightSectionProps = { onBack: () => void };

const MAX_COMPARE_SELECTION = 2;

// Real content (chart, add/delete, 2-row compare — Plan.md §11 phase 9). The
// entry draft and compare selection are local state, not uiStore: like
// NutritionSection, this screen unmounts on navigate-away rather than
// staying always-mounted, so there's no scroll-preservation reason to lift
// them (Plan.md §3 names bodyweightCompareSelection as uiStore state; this
// deviates deliberately for the same reason documented there).
export function BodyWeightSection({ onBack }: BodyWeightSectionProps) {
  const bodyweightEntries = useDomainStore((state) => state.bodyweightEntries);
  const logBodyweight = useDomainStore((state) => state.logBodyweight);
  const deleteBodyweightEntry = useDomainStore((state) => state.deleteBodyweightEntry);

  const [weightInput, setWeightInput] = useState<number | null>(null);
  const [compareSelection, setCompareSelection] = useState<number[]>([]);

  const stats = bodyweightStats(bodyweightEntries);
  // Chart reads oldest-first so the trend runs left-to-right; bodyweightEntries
  // itself is most-recent-first (domainStore's contract).
  const chartValues = [...bodyweightEntries].reverse().map((entry) => entry.weight);

  const handleLog = async () => {
    if (weightInput === null) {
      return;
    }
    await logBodyweight(weightInput, toIsoDate(new Date()));
    setWeightInput(null);
  };

  const toggleCompare = (id: number) => {
    setCompareSelection((prev) => {
      if (prev.includes(id)) {
        return prev.filter((selectedId) => selectedId !== id);
      }
      // FIFO: once 2 are selected, picking a third evicts the oldest pick.
      const next = [...prev, id];
      return next.length > MAX_COMPARE_SELECTION ? next.slice(next.length - MAX_COMPARE_SELECTION) : next;
    });
  };

  const compareEntries = compareSelection
    .map((id) => bodyweightEntries.find((entry) => entry.id === id))
    .filter((entry): entry is (typeof bodyweightEntries)[number] => entry !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date));
  const compareDelta =
    compareEntries.length === MAX_COMPARE_SELECTION ? compareEntries[1].weight - compareEntries[0].weight : null;

  return (
    <ProfileSectionShell title="Body Weight" onBack={onBack}>
      <Card style={styles.card}>
        <Text style={styles.kicker}>Trend</Text>
        {bodyweightEntries.length === 0 ? (
          <EmptyState message="Log first weigh-in →" />
        ) : (
          <>
            <LineChart values={chartValues} />
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{stats.latest?.toFixed(1) ?? '—'} kg</Text>
                <Text style={styles.statLabel}>Latest</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{stats.sevenDayAvg?.toFixed(1) ?? '—'} kg</Text>
                <Text style={styles.statLabel}>7-Day Avg</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>
                  {stats.changeVsSevenDaysAgo !== null ? `${stats.changeVsSevenDaysAgo > 0 ? '+' : ''}${stats.changeVsSevenDaysAgo.toFixed(1)}` : '–'} kg
                </Text>
                <Text style={styles.statLabel}>vs 7 Days Ago</Text>
              </View>
            </View>
          </>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.kicker}>Add Entry</Text>
        <NumberField label="Weight (kg)" placeholder="kg" value={weightInput} onChangeValue={setWeightInput} />
        <Button label="Log Weight" onPress={handleLog} disabled={weightInput === null} />
      </Card>

      <Card style={styles.card}>
        <View style={styles.historyHeader}>
          <Text style={styles.kicker}>History</Text>
          <Text style={styles.compareHint}>Tap up to 2 entries to compare</Text>
        </View>
        {bodyweightEntries.length === 0 ? (
          <EmptyState message="No entries yet" />
        ) : (
          bodyweightEntries.map((entry) => {
            const selected = compareSelection.includes(entry.id);
            return (
              <Pressable key={entry.id} style={[styles.entryRow, selected && styles.entryRowSelected]} onPress={() => toggleCompare(entry.id)}>
                <Text style={styles.entryDate}>{entry.date}</Text>
                <Text style={styles.entryWeight}>{entry.weight} kg</Text>
                <Pressable onPress={() => deleteBodyweightEntry(entry.id)} hitSlop={8}>
                  <Text style={styles.remove}>✕</Text>
                </Pressable>
              </Pressable>
            );
          })
        )}
        {compareDelta !== null ? (
          <Text style={styles.compareResult}>
            {compareEntries[0].date} → {compareEntries[1].date}: {compareDelta > 0 ? '+' : ''}
            {compareDelta.toFixed(1)} kg
          </Text>
        ) : null}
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
  statsRow: {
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
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compareHint: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.base,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  entryRowSelected: {
    backgroundColor: colors.accentSoft,
  },
  entryDate: {
    flex: 1,
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  entryWeight: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textSubtle,
  },
  remove: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.textFaint,
  },
  compareResult: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.accentSecondary,
  },
});
