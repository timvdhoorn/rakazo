import type { ReactNode } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/**
 * Scales its child to 95% while touched. It listens to raw touch events, which do not claim the
 * responder, so a native menu host around it still gets the tap and opens.
 */
export function PressScale({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const press = (to: number) => {
    if (!reducedMotion)
      scale.value = withTiming(to, { duration: 120, easing: Easing.out(Easing.ease) });
  };
  return (
    <Animated.View
      onTouchStart={() => press(0.95)}
      onTouchEnd={() => press(1)}
      onTouchCancel={() => press(1)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
