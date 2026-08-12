import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { Stepper } from '../components/Stepper';
import { TextField } from '../components/TextField';
import type { TemplateExerciseInput } from '../db/types';
import { EXERCISE_PRESETS } from '../domain/constants';
import { restSeconds } from '../domain/restSeconds';
import { useDomainStore } from '../store/domainStore';
import { useUiStore } from '../store/uiStore';
import { colors, radius, spacing, typography } from '../theme/tokens';

type TemplateBuilderSheetProps = { visible: boolean };

const DEFAULT_TARGET_SETS = 3;

// Create-vs-edit is driven by uiStore.templateBuilderEditingId, set by
// whoever opens the sheet (Templates screen) via openTemplateBuilder.
export function TemplateBuilderSheet({ visible }: TemplateBuilderSheetProps) {
  const editingId = useUiStore((state) => state.templateBuilderEditingId);
  const templates = useDomainStore((state) => state.templates);
  const loadTemplateExercises = useDomainStore((state) => state.loadTemplateExercises);
  const createTemplate = useDomainStore((state) => state.createTemplate);
  const updateTemplate = useDomainStore((state) => state.updateTemplate);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  const [name, setName] = useState('');
  const [exercises, setExercises] = useState<TemplateExerciseInput[]>([]);

  // Resets the local draft each time the sheet opens: the existing
  // name/exercise list when editing, blank when creating (Plan.md §9).
  // Deliberately keyed only on [visible, editingId] — the fetched exercise
  // list should load once per open, not re-run on unrelated template-list
  // updates while the sheet happens to be mounted-but-hidden.
  useEffect(() => {
    if (!visible) {
      return;
    }
    if (editingId === null) {
      setName('');
      setExercises([]);
      return;
    }
    const editingTemplate = templates.find((template) => template.id === editingId);
    setName(editingTemplate?.name ?? '');
    loadTemplateExercises(editingId).then((loaded) => {
      setExercises(
        loaded.map((exercise) => ({
          exercise_name: exercise.exercise_name,
          target_sets: exercise.target_sets,
          rest_seconds: exercise.rest_seconds,
          position: exercise.position,
        }))
      );
    });
  }, [visible, editingId]);

  const handleClose = () => setOpenSheet(null);

  const handleAddExercise = (exerciseName: string) => {
    if (exercises.some((exercise) => exercise.exercise_name === exerciseName)) {
      return;
    }
    const preset = EXERCISE_PRESETS.find((p) => p.name === exerciseName);
    setExercises((prev) => [
      ...prev,
      {
        exercise_name: exerciseName,
        target_sets: DEFAULT_TARGET_SETS,
        rest_seconds: restSeconds(preset?.type ?? 'isolation'),
        position: prev.length,
      },
    ]);
  };

  const handleRemoveExercise = (exerciseName: string) => {
    setExercises((prev) =>
      prev.filter((exercise) => exercise.exercise_name !== exerciseName).map((exercise, index) => ({ ...exercise, position: index }))
    );
  };

  const handleSetTargetSets = (exerciseName: string, targetSets: number) => {
    setExercises((prev) =>
      prev.map((exercise) => (exercise.exercise_name === exerciseName ? { ...exercise, target_sets: targetSets } : exercise))
    );
  };

  const handleSave = async () => {
    const finalName = name.trim() || 'Untitled Template';
    if (editingId !== null) {
      await updateTemplate(editingId, finalName, exercises);
    } else {
      await createTemplate(finalName, exercises);
    }
    handleClose();
  };

  const addedNames = new Set(exercises.map((exercise) => exercise.exercise_name));
  const availablePresets = EXERCISE_PRESETS.filter((preset) => !addedNames.has(preset.name));

  return (
    <BottomSheet visible={visible} onClose={handleClose} title={editingId !== null ? 'Edit Template' : 'New Template'}>
      <TextField label="Template name" value={name} onChangeText={setName} placeholder="Push Day A" />

      <Text style={styles.kicker}>Exercises</Text>
      {exercises.length === 0 ? (
        <Text style={styles.emptyText}>No exercises added yet.</Text>
      ) : (
        exercises.map((exercise) => (
          <View key={exercise.exercise_name} style={styles.exerciseRow}>
            <Text style={styles.exerciseName}>{exercise.exercise_name}</Text>
            <Stepper
              value={exercise.target_sets}
              onIncrement={() => handleSetTargetSets(exercise.exercise_name, exercise.target_sets + 1)}
              onDecrement={() => handleSetTargetSets(exercise.exercise_name, Math.max(0, exercise.target_sets - 1))}
            />
            <Pressable onPress={() => handleRemoveExercise(exercise.exercise_name)} hitSlop={8}>
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          </View>
        ))
      )}

      <Text style={styles.kicker}>Add an exercise</Text>
      {availablePresets.map((preset) => (
        <Pressable key={preset.name} style={styles.presetRow} onPress={() => handleAddExercise(preset.name)}>
          <Text style={styles.presetName}>{preset.name}</Text>
          <Text style={styles.presetMuscle}>{preset.muscle}</Text>
        </Pressable>
      ))}

      <Button label="Save Template" onPress={handleSave} disabled={exercises.length === 0} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  kicker: {
    fontFamily: typography.family.semibold,
    fontSize: typography.kicker,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  emptyText: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.textFaint,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.base,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  exerciseName: {
    flex: 1,
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  remove: {
    fontFamily: typography.family.semibold,
    fontSize: typography.body,
    color: colors.textFaint,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderRadius: radius.none,
    backgroundColor: colors.surfaceInput,
    paddingHorizontal: spacing.base,
  },
  presetName: {
    fontFamily: typography.family.regular,
    fontSize: typography.body,
    color: colors.text,
  },
  presetMuscle: {
    fontFamily: typography.family.regular,
    fontSize: typography.bodySmall,
    color: colors.textFaint,
  },
});
