import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

interface GrowthAnimationProps {
  stage: number;
  children: React.ReactNode;
  showPointsAnimation?: boolean;
  pointsText?: string;
}

export function GrowthAnimation({
  stage,
  children,
  showPointsAnimation = false,
  pointsText = '+1pt',
}: GrowthAnimationProps) {
  const prevStageRef = useRef(stage);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.5);
  const ptOpacity = useSharedValue(0);
  const ptTranslateY = useSharedValue(20);

  useEffect(() => {
    if (stage !== prevStageRef.current) {
      // Stage change animation
      // 1. Fade out current
      opacity.value = withTiming(0, { duration: 300 });
      // 2. Scale bounce
      scale.value = withSequence(
        withTiming(0.9, { duration: 300 }),
        withDelay(200, withSpring(1.05, { damping: 8, stiffness: 200 })),
        withSpring(1.0, { damping: 12, stiffness: 180 })
      );
      // 3. Fade in new stage
      opacity.value = withDelay(300, withTiming(1, { duration: 500 }));
      // 4. Glow effect
      glowOpacity.value = withDelay(
        300,
        withSequence(
          withTiming(0.6, { duration: 300, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 300, easing: Easing.in(Easing.ease) })
        )
      );
      glowScale.value = withDelay(
        300,
        withSequence(
          withTiming(0.5, { duration: 0 }),
          withTiming(1.3, { duration: 600, easing: Easing.out(Easing.ease) })
        )
      );

      prevStageRef.current = stage;
    }
  }, [stage, opacity, scale, glowOpacity, glowScale]);

  useEffect(() => {
    if (showPointsAnimation) {
      // Light bounce on point earn (no stage change)
      scale.value = withSequence(
        withSpring(1.05, { damping: 8, stiffness: 300 }),
        withSpring(1.0, { damping: 12, stiffness: 200 })
      );
      // Points text animation
      ptOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(800, withTiming(0, { duration: 300 }))
      );
      ptTranslateY.value = withSequence(
        withTiming(20, { duration: 0 }),
        withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) }),
        withDelay(800, withTiming(-10, { duration: 300 }))
      );
    }
  }, [showPointsAnimation, scale, ptOpacity, ptTranslateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  const ptStyle = useAnimatedStyle(() => ({
    opacity: ptOpacity.value,
    transform: [{ translateY: ptTranslateY.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Glow effect circle */}
      <Animated.View style={[styles.glow, glowStyle]} />
      {/* Main content */}
      <Animated.View style={animatedStyle}>
        {children}
      </Animated.View>
      {/* Points text */}
      <Animated.View style={[styles.ptBadge, ptStyle]}>
        <Text style={styles.ptText}>{pointsText}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.sunLight,
  },
  ptBadge: {
    position: 'absolute',
    bottom: -24,
    backgroundColor: Colors.greenLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ptText: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Colors.greenDark,
  },
});
