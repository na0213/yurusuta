import { ReactNode } from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

interface ChipProps {
  label: string;
  active?: boolean;
  icon?: ReactNode;
  color?: string;
  onPress: () => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function Chip({ label, active = false, icon, color, onPress }: ChipProps) {
  const accentColor = color ?? Colors.primary;
  const activeBg = hexToRgba(accentColor, 0.1);

  return (
    <TouchableOpacity
      style={[
        styles.base,
        active
          ? { backgroundColor: activeBg, borderColor: accentColor, borderWidth: 1.5 }
          : styles.inactive,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text
        style={[
          styles.label,
          active ? { color: accentColor, fontFamily: Fonts.displayMedium } : styles.inactiveLabel,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  inactive: {
    backgroundColor: 'transparent',
    borderColor: Colors.border,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    fontFamily: Fonts.body,
  },
  inactiveLabel: {
    color: Colors.text,
  },
});
