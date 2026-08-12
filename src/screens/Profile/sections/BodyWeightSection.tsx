import { ProfileSectionShell } from './ProfileSectionShell';

type BodyWeightSectionProps = { onBack: () => void };

// Real content (chart, add/delete, 2-row compare) lands in Plan.md §11 phase 9.
export function BodyWeightSection({ onBack }: BodyWeightSectionProps) {
  return <ProfileSectionShell title="Body Weight" onBack={onBack} />;
}
