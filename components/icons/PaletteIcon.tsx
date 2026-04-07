import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function PaletteIcon({ width = 24, height = 24, color = '#D4A843' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C12.5523 22 13 21.5523 13 21V19C13 18.4477 13.4477 18 14 18H16C19.3137 18 22 15.3137 22 12C22 6.47715 17.5228 2 12 2Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="8" cy="9" r="1" fill={color} />
      <Circle cx="12" cy="7" r="1" fill={color} />
      <Circle cx="16" cy="9" r="1" fill={color} />
    </Svg>
  );
}
