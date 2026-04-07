import { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';

interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'highlight' | 'success' | 'warning';
  style?: ViewStyle;
}

export function Card({ children, variant = 'default', style }: CardProps) {
  return (
    <View style={[styles.outer, style]}>
      <View style={[styles.base, styles[variant]]}>
        <LinearGradient
          pointerEvents="none"
          colors={stylesMap[variant]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.innerGlow}
        />
        {children}
      </View>
    </View>
  );
}

const stylesMap = {
  default: [Colors.surfaceInsetStart, Colors.surfaceInsetEnd] as const,
  highlight: ['rgba(255,255,255,0.58)', 'rgba(255,255,255,0.10)'] as const,
  success: ['rgba(255,255,255,0.50)', 'rgba(255,255,255,0.10)'] as const,
  warning: ['rgba(255,255,255,0.52)', 'rgba(255,255,255,0.08)'] as const,
} as const;

const styles = StyleSheet.create({
  outer: {
    borderRadius: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
  base: {
    borderRadius: 12,
    padding: 14,
    backgroundColor: Colors.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  default: {
    backgroundColor: Colors.card,
  },
  highlight: {
    backgroundColor: Colors.primaryLighter,
    borderColor: Colors.primaryLight,
  },
  success: {
    backgroundColor: Colors.greenLight,
    borderColor: '#C4DFC0',
  },
  warning: {
    backgroundColor: '#FFFBE2',
    borderLeftWidth: 3,
    borderLeftColor: Colors.sun,
  },
  innerGlow: {
    ...StyleSheet.absoluteFillObject,
  },
});
