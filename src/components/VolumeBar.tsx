import { StyleSheet, Text, View } from 'react-native';
import { VOLUME_LANDMARKS } from '../domain/constants';
import { colors, radius, spacing, typography } from '../theme/tokens';

type VolumeBarProps = {
  muscle: string;
  sets: number;
};

// One muscle group's weekly-volume row for Progress > Volume (Plan.md §11
// phase 8): a fill bar scaled to VOLUME_LANDMARKS.mrv (the flat 8/16/22
// sets/week ceiling, Plan.md §1/§4), with tick marks at MEV and MAV so the
// current count reads at a glance against all three landmarks. Fill is
// capped at 100% width past MRV rather than overflowing the track.
export function VolumeBar({ muscle, sets }: VolumeBarProps) {
  const fillPct = Math.min(100, (sets / VOLUME_LANDMARKS.mrv) * 100);
  const mevPct = (VOLUME_LANDMARKS.mev / VOLUME_LANDMARKS.mrv) * 100;
  const mavPct = (VOLUME_LANDMARKS.mav / VOLUME_LANDMARKS.mrv) * 100;

  return (
    <View style={styles.row}>
      <View style={styles.labelRow}>
        <Text style={styles.muscle}>{muscle}</Text>
        <Text style={styles.sets}>{sets} sets</Text>
      </View>
      <View style={styles.track}>
        <View testID="volume-bar-fill" style={[styles.fill, { width: `${fillPct}%` }]} />
        <View style={[styles.tick, { left: `${mevPct}%` }]} />
        <View style={[styles.tick, { left: `${mavPct}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.xxs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  muscle: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  sets: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textMuted,
  },
  track: {
    height: 8,
    borderRadius: radius.none,
    backgroundColor: colors.trackBg,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  tick: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: colors.outline,
  },
});
