import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { EmptyState } from '../../../components/EmptyState';
import { NumberField } from '../../../components/NumberField';
import { CARDIO_PRESETS, HIGH_FATIGUE_CARDIO } from '../../../domain/constants';
import { toIsoDate } from '../../../domain/dateWeek';
import { useDomainStore } from '../../../store/domainStore';
import { colors, radius, spacing, typography } from '../../../theme/tokens';
import { ProfileSectionShell } from './ProfileSectionShell';

type CardioSectionProps = { onBack: () => void };

// 'Padel' is a cardio-log-only option not in CARDIO_PRESETS (Plan.md §2) —
// it doesn't track distance, same as the non-distance presets.
const SELECTABLE_TYPES = [...CARDIO_PRESETS.map((preset) => preset.name), 'Padel'];

type CardioDraft = { type: string | null; durationMin: number | null; avgHr: number | null; distanceKm: number | null };
const BLANK_DRAFT: CardioDraft = { type: null, durationMin: null, avgHr: null, distanceKm: null };

// Real content (standalone log + high-fatigue banner — Plan.md §11 phase 9).
// Reached both from Profile's menu and, via the Train tab's Cardio button,
// as a deep link whose back-arrow returns to Train — both already handled
// generically by ProfileScreen/BottomTabNavigator's profileReturnTab
// mechanism (Plan.md §5), so this screen only needs its own onBack call.
export function CardioSection({ onBack }: CardioSectionProps) {
  const cardioSessions = useDomainStore((state) => state.cardioSessions);
  const logCardioSession = useDomainStore((state) => state.logCardioSession);
  const deleteCardioSession = useDomainStore((state) => state.deleteCardioSession);

  const [draft, setDraft] = useState<CardioDraft>(BLANK_DRAFT);

  const tracksDistance = CARDIO_PRESETS.find((preset) => preset.name === draft.type)?.tracksDistance ?? false;
  const isHighFatigue = draft.type !== null && HIGH_FATIGUE_CARDIO.includes(draft.type);
  const canLog = draft.type !== null && draft.durationMin !== null;

  const handleLog = async () => {
    if (!canLog || draft.type === null || draft.durationMin === null) {
      return;
    }
    await logCardioSession({
      session_id: null,
      date: toIsoDate(new Date()),
      type: draft.type,
      duration_min: draft.durationMin,
      avg_hr: draft.avgHr,
      distance_km: draft.distanceKm,
    });
    setDraft(BLANK_DRAFT);
  };

  return (
    <ProfileSectionShell title="Cardio" onBack={onBack}>
      <Card style={styles.card}>
        <Text style={styles.kicker}>New Entry</Text>
        <View style={styles.chips}>
          {SELECTABLE_TYPES.map((type) => (
            <Pressable
              key={type}
              style={[styles.chip, draft.type === type && styles.chipActive]}
              onPress={() => setDraft({ ...BLANK_DRAFT, type })}
            >
              <Text style={[styles.chipLabel, draft.type === type && styles.chipLabelActive]}>{type}</Text>
            </Pressable>
          ))}
        </View>

        {draft.type !== null ? (
          <>
            {isHighFatigue ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>
                  {draft.type} is a high-fatigue activity — it can interfere with recovery from your training.
                </Text>
              </View>
            ) : null}
            <NumberField
              label="Duration (min)"
              placeholder="min"
              value={draft.durationMin}
              onChangeValue={(durationMin) => setDraft((prev) => ({ ...prev, durationMin }))}
            />
            <NumberField
              label="Avg HR"
              placeholder="bpm"
              value={draft.avgHr}
              onChangeValue={(avgHr) => setDraft((prev) => ({ ...prev, avgHr }))}
            />
            {tracksDistance ? (
              <NumberField
                label="Distance (km)"
                placeholder="km"
                value={draft.distanceKm}
                onChangeValue={(distanceKm) => setDraft((prev) => ({ ...prev, distanceKm }))}
              />
            ) : null}
            <Button label="Log Cardio" onPress={handleLog} disabled={!canLog} />
          </>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.kicker}>History</Text>
        {cardioSessions.length === 0 ? (
          <EmptyState message="No cardio logged yet" />
        ) : (
          cardioSessions.map((session) => (
            <View key={session.id} style={styles.entryRow}>
              <View style={styles.entryInfo}>
                <Text style={styles.entryType}>{session.type}</Text>
                <Text style={styles.entryDetail}>
                  {session.date} · {session.duration_min} min
                  {session.avg_hr !== null ? ` · ${session.avg_hr} bpm` : ''}
                  {session.distance_km !== null ? ` · ${session.distance_km} km` : ''}
                </Text>
              </View>
              <Pressable onPress={() => deleteCardioSession(session.id)} hitSlop={8}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
          ))
        )}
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
  banner: {
    backgroundColor: colors.accentSoft,
    padding: spacing.base,
  },
  bannerText: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.accentSecondary,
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
  entryType: {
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
