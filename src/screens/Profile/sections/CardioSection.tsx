import { ProfileSectionShell } from './ProfileSectionShell';

type CardioSectionProps = { onBack: () => void };

// Real content (standalone log + high-fatigue banner) lands in Plan.md §11 phase 9.
export function CardioSection({ onBack }: CardioSectionProps) {
  return <ProfileSectionShell title="Cardio" onBack={onBack} />;
}
