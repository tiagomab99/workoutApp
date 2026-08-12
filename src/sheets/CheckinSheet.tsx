import { StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { Stepper } from '../components/Stepper';
import { stepRir } from '../domain/stepperDeltas';
import { navigationRef } from '../navigation/navigationRef';
import { useUiStore, type CheckinDraft } from '../store/uiStore';
import { colors, spacing, typography } from '../theme/tokens';

type CheckinSheetProps = { visible: boolean };

const FIELDS: { key: keyof CheckinDraft; label: string }[] = [
  { key: 'soreness', label: 'Soreness' },
  { key: 'energy', label: 'Energy' },
  { key: 'sleep', label: 'Sleep quality' },
  { key: 'motivation', label: 'Motivation' },
];

// Started by TrainHome's "Start Today's Workout" (uiStore.startCheckin), not
// by anything reading route params — the sheet is always-mounted (Plan.md
// §9) and reads which template it's gating from uiStore.checkinTemplateId.
export function CheckinSheet({ visible }: CheckinSheetProps) {
  const checkinDraft = useUiStore((state) => state.checkinDraft);
  const checkinResult = useUiStore((state) => state.checkinResult);
  const checkinTemplateId = useUiStore((state) => state.checkinTemplateId);
  const setCheckinField = useUiStore((state) => state.setCheckinField);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  const handleClose = () => setOpenSheet(null);

  // No navigation prop is available here — CheckinSheet is mounted in
  // OverlayHost as a sibling of the tab navigator, not inside any Screen
  // (Plan.md §5) — so this goes through the imperative navigationRef instead.
  const handleAccept = () => {
    const templateId = checkinTemplateId;
    const delta = checkinResult.delta;
    handleClose();
    if (templateId !== null && navigationRef.isReady()) {
      navigationRef.navigate('Train', { screen: 'ActiveWorkout', params: { templateId, checkinDelta: delta } });
    }
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="Daily Checkin">
      {FIELDS.map(({ key, label }) => {
        const value = checkinDraft[key];
        return (
          <View key={key} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            {/* Checkin fields share the RIR stepper's 0-5 range, so its
                clamp is reused rather than duplicating the bounds here. */}
            <Stepper
              value={value}
              onIncrement={() => setCheckinField(key, stepRir(value, 1))}
              onDecrement={() => setCheckinField(key, stepRir(value, -1))}
              disabledIncrement={value >= 5}
              disabledDecrement={value <= 0}
            />
          </View>
        );
      })}

      <View style={styles.banner}>
        <Text style={styles.bannerText}>{checkinResult.text}</Text>
      </View>

      <Button label="Accept" onPress={handleAccept} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  label: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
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
});
