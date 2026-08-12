import { ProfileSectionShell } from './ProfileSectionShell';

type NotificationsSectionProps = { onBack: () => void };

// Real content (computed static rows) lands in Plan.md §11 phase 9.
export function NotificationsSection({ onBack }: NotificationsSectionProps) {
  return <ProfileSectionShell title="Notifications" onBack={onBack} />;
}
