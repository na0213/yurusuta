import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function MapJapanIcon({ width = 24, height = 24, color = '#7CA8C4' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C9 2 7 4 7 6C7 8 8 9 8 11C8 13 6 14 5 16C4 18 5 20 7 21C9 22 11 21 12 20C13 21 15 22 17 21C19 20 20 18 19 16C18 14 16 13 16 11C16 9 17 8 17 6C17 4 15 2 12 2Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="12" r="1.5" fill={color} />
    </Svg>
  );
}
