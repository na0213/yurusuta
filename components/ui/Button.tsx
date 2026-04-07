import { ReactNode } from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'green' | 'outline' | 'ghost';
  size?: 'default' | 'small';
  fullWidth?: boolean;
  icon?: ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'default',
  fullWidth = false,
  icon,
  disabled = false,
  style,
}: ButtonProps) {
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    opacity.value = withTiming(0.85, { duration: 100 });
  };

  const handlePressOut = () => {
    opacity.value = withTiming(1, { duration: 100 });
  };

  return (
    <AnimatedTouchable
      style={[
        styles.outer,
        size === 'small' && styles.small,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={1}
    >
      <View style={[styles.base, styles[variant]]}>
        <LinearGradient
          pointerEvents="none"
          colors={buttonGradients[variant]}
          start={{ x: 0.08, y: 0 }}
          end={{ x: 0.92, y: 1 }}
          style={styles.innerGlow}
        />
        {icon}
        <Text
          style={[
            styles.label,
            styles[`${variant}Text` as keyof typeof styles],
            size === 'small' && styles.smallLabel,
          ]}
        >
          {label}
        </Text>
      </View>
    </AnimatedTouchable>
  );
}

const buttonGradients = {
  primary: [Colors.surfaceInsetStart, 'rgba(255,255,255,0.04)'] as const,
  green: [Colors.surfaceInsetStart, 'rgba(255,255,255,0.04)'] as const,
  outline: ['rgba(255,255,255,0.62)', 'rgba(255,255,255,0.04)'] as const,
  ghost: ['rgba(255,255,255,0.58)', 'rgba(255,255,255,0.10)'] as const,
} as const;

const styles = StyleSheet.create({
  outer: {
    borderRadius: 12,
    shadowColor: Colors.shadowSoft,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  fullWidth: {
    width: '100%',
  },
  small: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  disabled: {
    opacity: 0.72,
  },
  // variants
  primary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryDark,
  },
  green: {
    backgroundColor: Colors.green,
    borderColor: Colors.greenDark,
  },
  outline: {
    backgroundColor: Colors.card,
    borderColor: Colors.primary,
  },
  ghost: {
    backgroundColor: Colors.primaryLighter,
    borderColor: Colors.primaryLight,
  },
  innerGlow: {
    ...StyleSheet.absoluteFillObject,
  },
  // text styles
  label: {
    fontFamily: Fonts.display,
    fontSize: 14,
  },
  smallLabel: {
    fontSize: 11,
  },
  primaryText: {
    color: Colors.text,
  },
  greenText: {
    color: Colors.text,
  },
  outlineText: {
    color: Colors.text,
  },
  ghostText: {
    color: Colors.text,
  },
});
