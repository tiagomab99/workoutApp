import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../../theme/tokens';

type ProfileSectionShellProps = {
  title: string;
  onBack: () => void;
  children?: ReactNode;
};

// Shared frame for every Profile section (back-arrow + title). Real content
// for each section lands in Plan.md §11 phase 9 — until then `children` is
// omitted and a placeholder line shows instead.
export function ProfileSectionShell({ title, onBack, children }: ProfileSectionShellProps) {
  return (
    <View style={styles.screen}>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>←</Text>
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      {children ?? <Text style={styles.body}>Coming soon.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.xxl,
    gap: spacing.base,
  },
  back: {
    fontFamily: typography.family.semibold,
    fontSize: typography.sectionTitle,
    color: colors.text,
  },
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.sectionTitle,
    color: colors.text,
  },
  body: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textFaint,
  },
});
