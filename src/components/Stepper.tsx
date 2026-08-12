import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';

type StepperProps = {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabledDecrement?: boolean;
  disabledIncrement?: boolean;
};

// Plus/minus are literal text glyphs in the source design, not SVG icons
// (Plan.md §8) — reused here as-is inside a small square button.
export function Stepper({ value, onIncrement, onDecrement, disabledDecrement, disabledIncrement }: StepperProps) {
  return (
    <View style={styles.row}>
      <Pressable
        disabled={disabledDecrement}
        onPress={onDecrement}
        style={[styles.button, disabledDecrement && styles.buttonDisabled]}
      >
        <Text style={styles.glyph}>−</Text>
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        disabled={disabledIncrement}
        onPress={onIncrement}
        style={[styles.button, disabledIncrement && styles.buttonDisabled]}
      >
        <Text style={styles.glyph}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  button: {
    width: 28,
    height: 28,
    borderRadius: radius.stepper,
    backgroundColor: colors.surfaceInput,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.35,
  },
  glyph: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  value: {
    minWidth: 24,
    textAlign: 'center',
    fontFamily: typography.family.semibold,
    fontSize: typography.cardTitle,
    color: colors.text,
  },
});
