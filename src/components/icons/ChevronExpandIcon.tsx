import { Animated } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { colors } from '../../theme/tokens';
import { IconProps } from './types';

type ChevronExpandIconProps = IconProps & {
  // 0 = collapsed, 1 = expanded. The caller owns this value and drives it
  // with Animated.timing from its own toggle handler; this component only
  // renders the current frame, so it needs no state or effect of its own.
  rotation: Animated.Value;
};

export function ChevronExpandIcon({ size = 24, color = colors.textFaint, rotation }: ChevronExpandIconProps) {
  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Polyline points="6 9 12 15 18 9" />
      </Svg>
    </Animated.View>
  );
}
