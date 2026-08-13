jest.mock('../repositories/mesocycleRepository');
jest.mock('../repositories/templateRepository');
jest.mock('../repositories/sessionRepository');
jest.mock('../repositories/bodyweightRepository');
jest.mock('../repositories/nutritionRepository');
jest.mock('../repositories/cardioRepository');

import { render } from '@testing-library/react-native';
import * as bodyweightRepository from '../repositories/bodyweightRepository';
import * as cardioRepository from '../repositories/cardioRepository';
import * as mesocycleRepository from '../repositories/mesocycleRepository';
import * as nutritionRepository from '../repositories/nutritionRepository';
import * as sessionRepository from '../repositories/sessionRepository';
import * as templateRepository from '../repositories/templateRepository';
import { initialDomainState, useDomainStore } from '../store/domainStore';
import { initialUiState, useUiStore } from '../store/uiStore';
import { RootNavigator } from './RootNavigator';

// Mounts the full app tree (providers + tab navigator + nested stack + both
// always-mounted sheets); slow in this environment, especially under full
// suite parallelism — see BottomTabNavigator.test.tsx for the same pattern.
const TIMEOUT = 40000;

beforeEach(() => {
  useUiStore.setState(initialUiState);
  useDomainStore.setState(initialDomainState);
  jest.mocked(mesocycleRepository).getMesocycle.mockResolvedValue(null);
  jest.mocked(templateRepository).listTemplates.mockResolvedValue([]);
  jest.mocked(sessionRepository).listRecentSessions.mockResolvedValue([]);
  jest.mocked(sessionRepository).listExerciseResultsHistory.mockResolvedValue([]);
  jest.mocked(sessionRepository).listSessionSetsInDateRange.mockResolvedValue([]);
  jest.mocked(bodyweightRepository).listBodyweightEntries.mockResolvedValue([]);
  jest.mocked(nutritionRepository).getNutritionGoals.mockResolvedValue(null);
  jest.mocked(nutritionRepository).listNutritionEntries.mockResolvedValue([]);
  jest.mocked(cardioRepository).listCardioSessions.mockResolvedValue([]);
});

test(
  'boots to the Dashboard tab and loads initial data from the repositories',
  async () => {
    const { getByText } = await render(<RootNavigator />);
    expect(getByText('Dashboard')).toBeTruthy();
    expect(jest.mocked(mesocycleRepository).getMesocycle).toHaveBeenCalled();
  },
  TIMEOUT
);
