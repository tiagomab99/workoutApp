import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

type BellIconProps = IconProps & {
  unread?: boolean;
};

// The unread indicator is a separate absolutely-positioned dot in the source
// markup, not part of the SVG (Plan.md §8) — reproduced the same way here.
export function BellIcon({ size = 24, color = colors.textFaint, unread = false }: BellIconProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <Path d="M13.73 21a2 2 0 01-3.46 0" />
      </Svg>
      {unread ? (
        <View
          testID="bell-unread-dot"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.accent,
          }}
        />
      ) : null}
    </View>
  );
}
