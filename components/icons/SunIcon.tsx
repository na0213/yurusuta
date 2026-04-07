import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function SunIcon({ width = 24, height = 24, color = '#D4A843' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="5" stroke={color} strokeWidth={2} />
      <Path d="M12 1V3" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M12 21V23" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M4.22 4.22L5.64 5.64" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M18.36 18.36L19.78 19.78" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M1 12H3" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M21 12H23" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M4.22 19.78L5.64 18.36" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M18.36 5.64L19.78 4.22" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
