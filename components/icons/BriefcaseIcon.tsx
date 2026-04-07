import Svg, { Path, Rect } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function BriefcaseIcon({ width = 24, height = 24, color = '#7CA8C4' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="7" width="20" height="14" rx="2" stroke={color} strokeWidth={2} />
      <Path d="M16 7V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V7" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M12 12V16" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M8 12H16" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
