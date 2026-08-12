import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../../theme/tokens';
import type { ProfileSection } from '../../../store/uiStore';

type MenuItem = { section: Exclude<ProfileSection, 'menu'>; label: string };

const MENU_ITEMS: MenuItem[] = [
  { section: 'nutrition', label: 'Nutrition' },
  { section: 'bodyWeight', label: 'Body Weight' },
  { section: 'cardio', label: 'Cardio' },
  { section: 'notifications', label: 'Notifications' },
  { section: 'preferences', label: 'Preferences' },
];

type ProfileMenuSectionProps = {
  onSelectSection: (section: Exclude<ProfileSection, 'menu'>) => void;
};

export function ProfileMenuSection({ onSelectSection }: ProfileMenuSectionProps) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Profile</Text>
      {MENU_ITEMS.map((item) => (
        <Pressable key={item.section} style={styles.row} onPress={() => onSelectSection(item.section)}>
          <Text style={styles.rowLabel}>{item.label}</Text>
        </Pressable>
      ))}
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
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.pageTitle,
    color: colors.text,
  },
  row: {
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowLabel: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
});
