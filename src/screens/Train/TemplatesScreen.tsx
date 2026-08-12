import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { useDomainStore } from '../../store/domainStore';
import { useUiStore } from '../../store/uiStore';
import { colors, spacing, typography } from '../../theme/tokens';

export function TemplatesScreen() {
  const templates = useDomainStore((state) => state.templates);
  const deleteTemplate = useDomainStore((state) => state.deleteTemplate);
  const openTemplateBuilder = useUiStore((state) => state.openTemplateBuilder);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Manage Programs</Text>

      <Button label="New Template" onPress={() => openTemplateBuilder(null)} />

      {templates.length === 0 ? (
        <EmptyState message="No templates yet" />
      ) : (
        templates.map((template) => (
          <Card key={template.id} style={styles.row}>
            <Text style={styles.rowName}>{template.name}</Text>
            <View style={styles.rowActions}>
              <Pressable onPress={() => openTemplateBuilder(template.id)}>
                <Text style={styles.action}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => deleteTemplate(template.id)}>
                <Text style={styles.actionDestructive}>Delete</Text>
              </Pressable>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  title: {
    fontFamily: typography.family.extrabold,
    fontSize: typography.sectionTitle,
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowName: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  action: {
    fontFamily: typography.family.semibold,
    fontSize: typography.bodySmall,
    color: colors.accent,
  },
  actionDestructive: {
    fontFamily: typography.family.semibold,
    fontSize: typography.bodySmall,
    color: colors.accentSecondary,
  },
});
