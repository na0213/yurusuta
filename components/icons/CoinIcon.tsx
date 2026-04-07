import Svg, { Circle, Path } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function CoinIcon({ width = 24, height = 24, color = '#7CA8C4' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth={2} />
      <Path d="M12 6V8" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M12 16V18" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M9 9C9 9 9 8 12 8C15 8 15 9.5 15 10C15 10.5 15 12 12 12C9 12 9 13.5 9 14C9 14.5 9 16 12 16C15 16 15 15 15 15" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
