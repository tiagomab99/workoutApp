jest.mock('../../repositories/templateRepository');

import { fireEvent, render } from '@testing-library/react-native';
import type { WorkoutTemplate } from '../../db/types';
import { initialDomainState, useDomainStore } from '../../store/domainStore';
import { initialUiState, useUiStore } from '../../store/uiStore';
import { TemplatesScreen } from './TemplatesScreen';

const templates: WorkoutTemplate[] = [
  { id: 1, name: 'Push Day A', created_at: '' },
  { id: 2, name: 'Pull Day A', created_at: '' },
];

beforeEach(() => {
  useDomainStore.setState(initialDomainState);
  useUiStore.setState(initialUiState);
});

test('shows an empty state when there are no templates', async () => {
  const { getByText } = await render(<TemplatesScreen />);
  expect(getByText('No templates yet')).toBeTruthy();
});

test('lists every template by name', async () => {
  useDomainStore.setState({ templates });
  const { getByText } = await render(<TemplatesScreen />);
  expect(getByText('Push Day A')).toBeTruthy();
  expect(getByText('Pull Day A')).toBeTruthy();
});

test('"New Template" opens the builder sheet with no editing id', async () => {
  const { getByText } = await render(<TemplatesScreen />);
  await fireEvent.press(getByText('New Template'));
  expect(useUiStore.getState()).toMatchObject({ openSheet: 'templateBuilder', templateBuilderEditingId: null });
});

test('"Edit" opens the builder sheet with that template\'s id', async () => {
  useDomainStore.setState({ templates });
  const { getAllByText } = await render(<TemplatesScreen />);
  await fireEvent.press(getAllByText('Edit')[0]);
  expect(useUiStore.getState()).toMatchObject({ openSheet: 'templateBuilder', templateBuilderEditingId: 1 });
});

test('"Delete" removes the template from the list', async () => {
  useDomainStore.setState({ templates });
  const { getAllByText, queryByText } = await render(<TemplatesScreen />);
  await fireEvent.press(getAllByText('Delete')[0]);
  expect(queryByText('Push Day A')).toBeNull();
});
