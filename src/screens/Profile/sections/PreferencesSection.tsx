import { ProfileSectionShell } from './ProfileSectionShell';

type PreferencesSectionProps = { onBack: () => void };

// Real content (mostly static + live RIR-schedule row) lands in Plan.md §11 phase 9.
export function PreferencesSection({ onBack }: PreferencesSectionProps) {
  return <ProfileSectionShell title="Preferences" onBack={onBack} />;
}
