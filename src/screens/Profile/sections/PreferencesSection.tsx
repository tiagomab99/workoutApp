import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/Card';
import { getTargetRIR } from '../../../domain/rir';
import { useDomainStore } from '../../../store/domainStore';
import { colors, spacing, typography } from '../../../theme/tokens';
import { ProfileSectionShell } from './ProfileSectionShell';

type PreferencesSectionProps = { onBack: () => void };

type PreferenceRow = { label: string; value: string };

// Display-only for v1 (Plan.md §4.7) — an editable-settings table needs its
// own migration and is future work. Values describe the app's actual fixed
// behavior (Plan.md §10's formulas), not user-editable defaults.
const STATIC_ROWS: PreferenceRow[] = [
  { label: 'Units', value: 'Kilograms (kg)' },
  { label: 'Rest Times', value: '180s compound · 105s isolation' },
  { label: 'RIR Scale', value: '0–5 (0 = failure)' },
  { label: 'Auto-Regulation', value: "On — daily checkin adjusts today's working sets" },
  { label: 'Warm-Up Ramp', value: '20% / 50% / 75% / 90% of working weight' },
  { label: 'Deload Strategy', value: 'RIR 4 across all sets during the deload week' },
];

// The one live-bound row (Plan.md §4.7): reads the current mesocycle's
// schedule and this week's target RIR — everything else above stays static.
export function PreferencesSection({ onBack }: PreferencesSectionProps) {
  const mesocycle = useDomainStore((state) => state.mesocycle);

  const targetRirValue = mesocycle
    ? `${mesocycle.rir_schedule === 'strength' ? 'Strength' : 'Hypertrophy'} — Week ${mesocycle.week}: RIR ${getTargetRIR(mesocycle)}`
    : 'No mesocycle set up yet';

  return (
    <ProfileSectionShell title="Preferences" onBack={onBack}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Target RIR Schedule</Text>
          <Text style={styles.value}>{targetRirValue}</Text>
        </View>
        {STATIC_ROWS.map((row) => (
          <View key={row.label} style={styles.row}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={styles.value}>{row.value}</Text>
          </View>
        ))}
      </Card>
    </ProfileSectionShell>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.base,
  },
  row: {
    gap: spacing.xxs,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  label: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  value: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.text,
  },
});
