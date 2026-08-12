import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { RootTabParamList } from '../../navigation/types';
import { useUiStore } from '../../store/uiStore';
import type { ProfileSection } from '../../store/uiStore';
import { BodyWeightSection } from './sections/BodyWeightSection';
import { CardioSection } from './sections/CardioSection';
import { NotificationsSection } from './sections/NotificationsSection';
import { NutritionSection } from './sections/NutritionSection';
import { PreferencesSection } from './sections/PreferencesSection';
import { ProfileMenuSection } from './sections/ProfileMenuSection';

// Owns the Profile tab's internal section switch (Plan.md §5) — Progress and
// Profile are single screens/routes that switch sections via uiStore rather
// than nested navigator routes, which is what makes "return to origin tab"
// tractable for the Nutrition-tab and Train-Cardio deep links.
export function ProfileScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const profileSection = useUiStore((state) => state.profileSection);
  const profileReturnTab = useUiStore((state) => state.profileReturnTab);
  const goToProfileSection = useUiStore((state) => state.goToProfileSection);
  const exitProfileSection = useUiStore((state) => state.exitProfileSection);

  const handleBack = () => {
    if (profileReturnTab !== 'Profile') {
      navigation.navigate(profileReturnTab);
    }
    exitProfileSection();
  };

  const handleSelectSection = (section: Exclude<ProfileSection, 'menu'>) => {
    goToProfileSection(section, 'Profile');
  };

  switch (profileSection) {
    case 'nutrition':
      return <NutritionSection onBack={handleBack} />;
    case 'bodyWeight':
      return <BodyWeightSection onBack={handleBack} />;
    case 'cardio':
      return <CardioSection onBack={handleBack} />;
    case 'notifications':
      return <NotificationsSection onBack={handleBack} />;
    case 'preferences':
      return <PreferencesSection onBack={handleBack} />;
    case 'menu':
    default:
      return <ProfileMenuSection onSelectSection={handleSelectSection} />;
  }
}
