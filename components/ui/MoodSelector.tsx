import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

interface MoodFaceProps {
  mood: 1 | 2 | 3 | 4 | 5;
  color: string;
  size?: number;
}

function MoodFace({ mood, color, size = 32 }: MoodFaceProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 1;
  const eyeY = cy - size * 0.1;
  const eyeOffsetX = size * 0.15;
  const eyeR = size * 0.06;

  if (mood === 1) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.5} fill="none" />
        <Path
          d={`M ${cx - eyeOffsetX - eyeR} ${eyeY - eyeR * 2} Q ${cx - eyeOffsetX} ${eyeY - eyeR * 3.5} ${cx - eyeOffsetX + eyeR} ${eyeY - eyeR * 2}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${cx + eyeOffsetX - eyeR} ${eyeY - eyeR * 2} Q ${cx + eyeOffsetX} ${eyeY - eyeR * 3.5} ${cx + eyeOffsetX + eyeR} ${eyeY - eyeR * 2}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
        <Circle cx={cx - eyeOffsetX} cy={eyeY} r={eyeR} fill={color} />
        <Circle cx={cx + eyeOffsetX} cy={eyeY} r={eyeR} fill={color} />
        <Path
          d={`M ${cx - size * 0.2} ${cy + size * 0.2} Q ${cx} ${cy + size * 0.08} ${cx + size * 0.2} ${cy + size * 0.2}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  if (mood === 2) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.5} fill="none" />
        <Circle cx={cx - eyeOffsetX} cy={eyeY} r={eyeR} fill={color} />
        <Circle cx={cx + eyeOffsetX} cy={eyeY} r={eyeR} fill={color} />
        <Path
          d={`M ${cx - size * 0.18} ${cy + size * 0.15} L ${cx + size * 0.18} ${cy + size * 0.15}`}
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  if (mood === 3) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.5} fill="none" />
        <Circle cx={cx - eyeOffsetX} cy={eyeY} r={eyeR} fill={color} />
        <Circle cx={cx + eyeOffsetX} cy={eyeY} r={eyeR} fill={color} />
        <Path
          d={`M ${cx - size * 0.18} ${cy + size * 0.12} Q ${cx} ${cy + size * 0.22} ${cx + size * 0.18} ${cy + size * 0.12}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  if (mood === 4) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.5} fill="none" />
        <Path
          d={`M ${cx - eyeOffsetX - eyeR} ${eyeY} Q ${cx - eyeOffsetX} ${eyeY - eyeR * 2} ${cx - eyeOffsetX + eyeR} ${eyeY}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${cx + eyeOffsetX - eyeR} ${eyeY} Q ${cx + eyeOffsetX} ${eyeY - eyeR * 2} ${cx + eyeOffsetX + eyeR} ${eyeY}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${cx - size * 0.2} ${cy + size * 0.1} Q ${cx} ${cy + size * 0.28} ${cx + size * 0.2} ${cy + size * 0.1}`}
          stroke={color}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  // mood === 5: Heart eyes + big smile
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={1.5} fill="none" />
      <Path
        d={`M ${cx - eyeOffsetX} ${eyeY + eyeR}
            C ${cx - eyeOffsetX} ${eyeY - eyeR}, ${cx - eyeOffsetX - eyeR * 2} ${eyeY - eyeR},
              ${cx - eyeOffsetX - eyeR * 2} ${eyeY}
            C ${cx - eyeOffsetX - eyeR * 2} ${eyeY + eyeR * 1.5}, ${cx - eyeOffsetX} ${eyeY + eyeR * 2},
              ${cx - eyeOffsetX} ${eyeY + eyeR}
            C ${cx - eyeOffsetX} ${eyeY + eyeR * 2}, ${cx - eyeOffsetX + eyeR * 2} ${eyeY + eyeR * 1.5},
              ${cx - eyeOffsetX + eyeR * 2} ${eyeY}
            C ${cx - eyeOffsetX + eyeR * 2} ${eyeY - eyeR}, ${cx - eyeOffsetX} ${eyeY - eyeR},
              ${cx - eyeOffsetX} ${eyeY + eyeR} Z`}
        fill={color}
      />
      <Path
        d={`M ${cx + eyeOffsetX} ${eyeY + eyeR}
            C ${cx + eyeOffsetX} ${eyeY - eyeR}, ${cx + eyeOffsetX - eyeR * 2} ${eyeY - eyeR},
              ${cx + eyeOffsetX - eyeR * 2} ${eyeY}
            C ${cx + eyeOffsetX - eyeR * 2} ${eyeY + eyeR * 1.5}, ${cx + eyeOffsetX} ${eyeY + eyeR * 2},
              ${cx + eyeOffsetX} ${eyeY + eyeR}
            C ${cx + eyeOffsetX} ${eyeY + eyeR * 2}, ${cx + eyeOffsetX + eyeR * 2} ${eyeY + eyeR * 1.5},
              ${cx + eyeOffsetX + eyeR * 2} ${eyeY}
            C ${cx + eyeOffsetX + eyeR * 2} ${eyeY - eyeR}, ${cx + eyeOffsetX} ${eyeY - eyeR},
              ${cx + eyeOffsetX} ${eyeY + eyeR} Z`}
        fill={color}
      />
      <Path
        d={`M ${cx - size * 0.22} ${cy + size * 0.1} Q ${cx} ${cy + size * 0.32} ${cx + size * 0.22} ${cy + size * 0.1}`}
        stroke={color}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

const MOOD_CONFIG = [
  { mood: 1, label: 'つらい', color: Colors.rose },
  { mood: 2, label: 'ふつう', color: Colors.textLight },
  { mood: 3, label: 'まあまあ', color: Colors.sun },
  { mood: 4, label: 'いい感じ', color: Colors.green },
  { mood: 5, label: '最高！', color: Colors.primary },
] as const;

interface MoodItemProps {
  moodData: (typeof MOOD_CONFIG)[number];
  selected: boolean;
  onPress: () => void;
}

function MoodItem({ moodData, selected, onPress }: MoodItemProps) {
  const scale = useSharedValue(selected ? 1.2 : 1.0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!selected && scale.value > 1.0) {
    scale.value = withSpring(1.0);
  }

  const handlePress = () => {
    scale.value = withSpring(1.2, { damping: 10, stiffness: 200 });
    onPress();
  };

  return (
    <TouchableOpacity style={styles.moodItem} onPress={handlePress} activeOpacity={0.7}>
      <Animated.View style={animatedStyle}>
        <MoodFace
          mood={moodData.mood}
          color={selected ? moodData.color : Colors.textLight}
          size={32}
        />
      </Animated.View>
      <Text style={[styles.moodLabel, selected && { color: moodData.color }]}>
        {moodData.label}
      </Text>
    </TouchableOpacity>
  );
}

interface MoodSelectorProps {
  value: number | null;
  onChange: (mood: number) => void;
}

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <View style={styles.container}>
      {MOOD_CONFIG.map((moodData) => (
        <MoodItem
          key={moodData.mood}
          moodData={moodData}
          selected={value === moodData.mood}
          onPress={() => onChange(moodData.mood)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  moodItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  moodLabel: {
    fontFamily: Fonts.bodyLight,
    fontSize: 8,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
