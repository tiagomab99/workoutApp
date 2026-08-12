import { useEffect } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Button } from '../components/Button';
import { useUiStore } from '../store/uiStore';
import { colors, radius, spacing, typography } from '../theme/tokens';

const RING_RADIUS = 80;
const RING_STROKE_WIDTH = 8;
const RING_CIRCUMFERENCE = 502.65; // 2*pi*80 (Plan.md §9's exact constant)
const RING_SIZE = (RING_RADIUS + RING_STROKE_WIDTH) * 2;
const TICK_MS = 250;
const ADD_SECONDS = 30;

// Always-mounted in OverlayHost (Plan.md §5/§9), visibility driven entirely
// by uiStore.restTimer.active — auto-started by ActiveWorkoutScreen's
// "Save Set" handler, not opened directly by anything else.
export function RestTimerOverlay() {
  const restTimer = useUiStore((state) => state.restTimer);
  const pauseRestTimer = useUiStore((state) => state.pauseRestTimer);
  const resumeRestTimer = useUiStore((state) => state.resumeRestTimer);
  const addRestTimerSeconds = useUiStore((state) => state.addRestTimerSeconds);
  const skipRestTimer = useUiStore((state) => state.skipRestTimer);
  const tickRestTimer = useUiStore((state) => state.tickRestTimer);

  // The one justified effect in this component: a live countdown has no
  // declarative alternative. tickRestTimer recomputes `remaining` from
  // Date.now() itself (Plan.md §9) — this interval only decides *when* to
  // ask for that recomputation, so it can't drift into an inaccurate total.
  useEffect(() => {
    if (!restTimer.active || restTimer.paused) {
      return;
    }
    const interval = setInterval(tickRestTimer, TICK_MS);
    return () => clearInterval(interval);
  }, [restTimer.active, restTimer.paused, tickRestTimer]);

  const progress = restTimer.total === 0 ? 0 : restTimer.remaining / restTimer.total;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <Modal transparent visible={restTimer.active} animationType="fade" onRequestClose={skipRestTimer}>
      <View style={styles.scrim}>
        <View style={styles.card}>
          <Text style={styles.label}>Rest</Text>

          <View style={styles.ringWrapper}>
            <Svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} style={styles.ring}>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke={colors.trackBg}
                strokeWidth={RING_STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke={colors.accent}
                strokeWidth={RING_STROKE_WIDTH}
                fill="none"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.digits}>{restTimer.remaining}</Text>
          </View>

          {restTimer.nextExerciseName ? <Text style={styles.nextLabel}>Up Next: {restTimer.nextExerciseName}</Text> : null}

          <View style={styles.row}>
            <Button
              label={restTimer.paused ? 'Resume' : 'Pause'}
              variant="secondary"
              onPress={restTimer.paused ? resumeRestTimer : pauseRestTimer}
            />
            <Button label={`+${ADD_SECONDS}s`} variant="secondary" onPress={() => addRestTimerSeconds(ADD_SECONDS)} />
          </View>
          <Button label="Skip" onPress={skipRestTimer} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '84%',
    backgroundColor: colors.surface,
    borderRadius: radius.none,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.base,
  },
  label: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    transform: [{ rotate: '-90deg' }],
  },
  digits: {
    position: 'absolute',
    fontFamily: typography.family.extrabold,
    fontSize: typography.timerDigits,
    color: colors.text,
  },
  nextLabel: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textSubtle,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.base,
  },
});
