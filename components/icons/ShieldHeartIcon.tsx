import Svg, { Path } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function ShieldHeartIcon({ width = 24, height = 24, color = '#9E8EBE' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22C12 22 4 18 4 11V5L12 2L20 5V11C20 18 12 22 12 22Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.5 10C9.5 9 10 8 11 8C11.5 8 12 8.25 12 8.25C12 8.25 12.5 8 13 8C14 8 14.5 9 14.5 10C14.5 11 12 13.5 12 13.5C12 13.5 9.5 11 9.5 10Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
