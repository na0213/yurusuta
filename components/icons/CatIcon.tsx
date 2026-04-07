import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function CatIcon({ width = 24, height = 24, color = '#B8860B' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5C8.13401 5 5 8.13401 5 12C5 14.7 6.4 17.1 8.5 18.5C8.5 18.5 9 22 12 22C15 22 15.5 18.5 15.5 18.5C17.6 17.1 19 14.7 19 12C19 8.13401 15.866 5 12 5Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M8 2L7 7" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M16 2L17 7" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="9.5" cy="12" r="1" fill={color} />
      <Circle cx="14.5" cy="12" r="1" fill={color} />
      <Path d="M9.5 15.5C9.5 15.5 10.5 16.5 12 16.5C13.5 16.5 14.5 15.5 14.5 15.5" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}
