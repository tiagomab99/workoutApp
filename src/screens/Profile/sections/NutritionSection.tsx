import { ProfileSectionShell } from './ProfileSectionShell';

type NutritionSectionProps = { onBack: () => void };

// Real content (goals editor, donut, meal log) lands in Plan.md §11 phase 9.
export function NutritionSection({ onBack }: NutritionSectionProps) {
  return <ProfileSectionShell title="Nutrition" onBack={onBack} />;
}
