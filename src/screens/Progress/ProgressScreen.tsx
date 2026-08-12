import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../theme/tokens';

// Placeholder for Plan.md §11 phase 8 (Analytics + Volume tabs). Wired into
// navigation now so tab switching/routing can be verified in phase 4.
export function ProgressScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Progress</Text>
      <Text style={styles.body}>Analytics and volume tracking are coming soon.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.pageTitle,
    color: colors.text,
  },
  body: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textFaint,
  },
});
