import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { BottomSheet } from './BottomSheet';

// Mounting an Animated Modal takes noticeably longer than the default 5s
// test timeout in this environment — see ChevronExpandIcon.test.tsx.
const TIMEOUT = 20000;

test(
  'renders the title and children',
  async () => {
    const { getByText } = await render(
      <BottomSheet visible title="Edit Mesocycle" onClose={() => {}}>
        <Text>Form fields</Text>
      </BottomSheet>
    );
    expect(getByText('Edit Mesocycle')).toBeTruthy();
    expect(getByText('Form fields')).toBeTruthy();
  },
  TIMEOUT
);

test(
  'omits the title when none is given',
  async () => {
    const { queryByText } = await render(
      <BottomSheet visible onClose={() => {}}>
        <Text>Form fields</Text>
      </BottomSheet>
    );
    expect(queryByText('Edit Mesocycle')).toBeNull();
  },
  TIMEOUT
);

test(
  'fires onClose when the scrim is pressed',
  async () => {
    const onClose = jest.fn();
    const { getByTestId } = await render(
      <BottomSheet visible onClose={onClose}>
        <Text>Form fields</Text>
      </BottomSheet>
    );
    // The scrim is the only Pressable without visible text; target it by
    // its position (first Pressable-rendered node) via testID instead.
    await fireEvent.press(getByTestId('bottom-sheet-scrim'));
    expect(onClose).toHaveBeenCalledTimes(1);
  },
  TIMEOUT
);
