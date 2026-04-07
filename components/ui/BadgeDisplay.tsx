import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { Badge } from '@/types';
import {
  SproutIcon,
  ShieldHeartIcon,
  StarIcon,
  FlowerIcon,
  BadgeIcon,
} from '@/components/icons';

interface BadgeDisplayProps {
  badge: Badge;
  earned: boolean;
  size: 'small' | 'large';
  /** When large, show only the icon circle (no name/description below). */
  iconOnly?: boolean;
}

interface BadgeIconComponentProps {
  iconName: string;
  color: string;
  size: number;
}

function BadgeIconComponent({ iconName, color, size }: BadgeIconComponentProps) {
  const props = { width: size, height: size, color };
  switch (iconName) {
    case 'SproutIcon':
      return <SproutIcon {...props} />;
    case 'ShieldHeartIcon':
      return <ShieldHeartIcon {...props} />;
    case 'StarIcon':
      return <StarIcon {...props} />;
    case 'FlowerIcon':
      return <FlowerIcon {...props} />;
    case 'BadgeIcon':
      return <BadgeIcon {...props} />;
    default:
      return <BadgeIcon {...props} />;
  }
}

export function BadgeDisplay({ badge, earned, size, iconOnly = false }: BadgeDisplayProps) {
  const isSmall = size === 'small';
  const containerSize = isSmall ? 40 : 80;
  const iconSize = isSmall ? 20 : 40;
  const iconColor = earned ? badge.color : Colors.textLight;

  return (
    <View style={[styles.wrapper, !isSmall && !iconOnly && styles.largeWrapper]}>
      <View
        style={[
          styles.circle,
          {
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
            backgroundColor: earned ? `${badge.color}22` : Colors.border,
          },
          !earned && styles.unearned,
        ]}
      >
        <BadgeIconComponent iconName={badge.iconName} color={iconColor} size={iconSize} />
      </View>
      {!isSmall && !iconOnly && (
        <View style={styles.info}>
          <Text style={[styles.name, !earned && styles.unearnedText]}>{badge.name}</Text>
          <Text style={styles.description}>{badge.description}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  largeWrapper: {
    gap: 8,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  unearned: {
    opacity: 0.3,
  },
  info: {
    alignItems: 'center',
    gap: 2,
  },
  name: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
  unearnedText: {
    color: Colors.textLight,
  },
  description: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
