import { Pressable, StyleSheet, Text } from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { EXERCISE_PRESETS } from '../domain/constants';
import { useUiStore } from '../store/uiStore';
import { colors, radius, spacing, typography } from '../theme/tokens';

type AddExerciseSheetProps = { visible: boolean };

// Mid-workout equivalent of TemplateBuilderSheet's preset picker: appends an
// extra (is_extra) exercise to the in-progress activeWorkoutDraft rather than
// to a template. Presets already in the draft (from the template, or added
// earlier this session) are filtered out to prevent duplicates.
export function AddExerciseSheet({ visible }: AddExerciseSheetProps) {
  const activeWorkoutDraft = useUiStore((state) => state.activeWorkoutDraft);
  const addExtraExercise = useUiStore((state) => state.addExtraExercise);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  const handleClose = () => setOpenSheet(null);

  const handleAdd = (exerciseName: string) => {
    addExtraExercise(exerciseName);
    handleClose();
  };

  const addedNames = new Set(activeWorkoutDraft?.exercises.map((exercise) => exercise.exerciseName) ?? []);
  const availablePresets = EXERCISE_PRESETS.filter((preset) => !addedNames.has(preset.name));

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="Add Exercise">
      {availablePresets.length === 0 ? (
        <Text style={styles.emptyText}>Every exercise is already in this workout.</Text>
      ) : (
        availablePresets.map((preset) => (
          <Pressable key={preset.name} style={styles.presetRow} onPress={() => handleAdd(preset.name)}>
            <Text style={styles.presetName}>{preset.name}</Text>
            <Text style={styles.presetMuscle}>{preset.muscle}</Text>
          </Pressable>
        ))
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  emptyText: {
    fontFamily: typography.family.regular,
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
