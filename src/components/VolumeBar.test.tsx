import { render } from '@testing-library/react-native';
import { VolumeBar } from './VolumeBar';

type GetByTestId = Awaited<ReturnType<typeof render>>['getByTestId'];

function fillWidth(getByTestId: GetByTestId): string | undefined {
  const fill = getByTestId('volume-bar-fill');
  const style = fill.props.style as { width?: string }[];
  return style.find((s) => s.width !== undefined)?.width;
}

test('renders the muscle name and set count', async () => {
  const { getByText } = await render(<VolumeBar muscle="Chest" sets={10} />);
  expect(getByText('Chest')).toBeTruthy();
  expect(getByText('10 sets')).toBeTruthy();
});

test('fills proportionally to MRV (22)', async () => {
  const { getByTestId } = await render(<VolumeBar muscle="Back" sets={11} />);
  expect(fillWidth(getByTestId)).toBe('50%');
});

test('caps the fill at 100% once sets exceed MRV', async () => {
  const { getByTestId } = await render(<VolumeBar muscle="Quads" sets={30} />);
  expect(fillWidth(getByTestId)).toBe('100%');
});

test('0 sets renders a 0%-wide fill', async () => {
  const { getByTestId } = await render(<VolumeBar muscle="Calves" sets={0} />);
  expect(fillWidth(getByTestId)).toBe('0%');
});
