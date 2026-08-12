import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme/tokens';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxHeightPct?: number;
  scroll?: boolean;
};

const ANIMATION_MS = 220;
const OFFSCREEN_Y = 600;

// All 5 sheets are always-mounted inside OverlayHost (Plan.md §9) and just
// toggle `visible` from uiStore.openSheet — there's no local event to hook
// the slide animation into, since the open/close happens elsewhere in the
// tree. Reacting to an external prop change with an imperative animation is
// exactly the case docs/coding-standards.md's "avoid effects" rule carves
// out (no declarative alternative exists here).
//
// Known simplification: because Modal's own `visible` is tied directly to
// this prop, the *close* transition is an instant native dismiss rather
// than an animated slide-out — the panel slides in on open, but not back
// out on close. Revisit if phase 10 polish wants a matching close animation
// (would need a short-lived "still closing" local state to delay the
// Modal's own unmount until the animation finishes).
export function BottomSheet({ visible, onClose, title, children, maxHeightPct = 0.84, scroll = true }: BottomSheetProps) {
  const translateY = useRef(new Animated.Value(OFFSCREEN_Y)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: visible ? 0 : OFFSCREEN_Y,
      duration: ANIMATION_MS,
      useNativeDriver: true,
    }).start();
  }, [visible, translateY]);

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="none">
      <Pressable testID="bottom-sheet-scrim" style={styles.scrim} onPress={onClose} />
      <View style={styles.wrapper} pointerEvents="box-none">
        <Animated.View style={[styles.panel, { maxHeight: `${maxHeightPct * 100}%`, transform: [{ translateY }] }]}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {scroll ? <ScrollView>{children}</ScrollView> : children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  wrapper: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  panel: {
    backgroundColor: colors.surface,
    padding: spacing.xxl,
    gap: spacing.base,
  },
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.sheetTitleLg,
    color: colors.text,
  },
});
