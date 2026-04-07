import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function PlantIcon({ width = 24, height = 24, color = '#6B9E6B' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22V10" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M12 10C12 6 8 3 5 3C5 7 8 10 12 10Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 14C12 10 16 7 19 7C19 11 16 14 12 14Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="12" cy="6" r="2" stroke={color} strokeWidth={2} />
    </Svg>
  );
}
