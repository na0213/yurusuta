import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function FlowerIcon({ width = 24, height = 24, color = '#6B9E6B' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={2} />
      <Path d="M12 2C12 2 10 5 12 7C14 5 12 2 12 2Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 17C12 17 10 20 12 22C14 20 12 17 12 17Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M2 12C2 12 5 10 7 12C5 14 2 12 2 12Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M17 12C17 12 20 10 22 12C20 14 17 12 17 12Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M4.22 4.22C4.22 4.22 5.64 7.5 8 7C7.5 4.64 4.22 4.22 4.22 4.22Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M16 17C16 17 19.28 17.42 19.78 15.06C17.42 14.56 16 17 16 17Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M4.22 19.78C4.22 19.78 7.5 18.36 7 16C4.64 16.5 4.22 19.78 4.22 19.78Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M19.78 4.22C19.78 4.22 16.5 5.64 17 8C19.36 7.5 19.78 4.22 19.78 4.22Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
