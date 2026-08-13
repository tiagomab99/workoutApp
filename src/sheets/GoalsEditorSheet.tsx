import { useEffect, useState } from 'react';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/Button';
import { NumberField } from '../components/NumberField';
import { useDomainStore } from '../store/domainStore';
import { useUiStore } from '../store/uiStore';

type GoalsEditorSheetProps = { visible: boolean };

const DEFAULT_CALORIES = 2200;
const DEFAULT_PROTEIN = 180;
const DEFAULT_CARBS = 220;

// Edits the nutrition_goals singleton row (Plan.md §2/§11 phase 9), opened
// from NutritionSection's "Edit Goals" button. Local draft resets from the
// current goals (or defaults, for a first-time save) each time the sheet
// opens — same pattern as MesocycleSetupSheet.
export function GoalsEditorSheet({ visible }: GoalsEditorSheetProps) {
  const nutritionGoals = useDomainStore((state) => state.nutritionGoals);
  const saveNutritionGoals = useDomainStore((state) => state.saveNutritionGoals);
  const setOpenSheet = useUiStore((state) => state.setOpenSheet);

  const [calories, setCalories] = useState<number | null>(DEFAULT_CALORIES);
  const [protein, setProtein] = useState<number | null>(DEFAULT_PROTEIN);
  const [carbs, setCarbs] = useState<number | null>(DEFAULT_CARBS);

  useEffect(() => {
    if (!visible) {
      return;
    }
    setCalories(nutritionGoals?.calories ?? DEFAULT_CALORIES);
    setProtein(nutritionGoals?.protein ?? DEFAULT_PROTEIN);
    setCarbs(nutritionGoals?.carbs ?? DEFAULT_CARBS);
  }, [visible, nutritionGoals]);

  const handleClose = () => setOpenSheet(null);

  const handleSave = async () => {
    await saveNutritionGoals({
      calories: calories ?? DEFAULT_CALORIES,
      protein: protein ?? DEFAULT_PROTEIN,
      carbs: carbs ?? DEFAULT_CARBS,
    });
    handleClose();
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="Edit Goals">
      <NumberField label="Daily calories" value={calories} onChangeValue={setCalories} />
      <NumberField label="Protein (g)" value={protein} onChangeValue={setProtein} />
      <NumberField label="Carbs (g)" value={carbs} onChangeValue={setCarbs} />
      <Button label="Save Goals" onPress={handleSave} />
    </BottomSheet>
  );
}
