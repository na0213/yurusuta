import Svg, { Path } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function LotusIcon({ width = 24, height = 24, color = '#9E8EBE' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22C12 22 6 18 6 12C6 9 8 7 10 7C11 7 12 7.5 12 7.5C12 7.5 13 7 14 7C16 7 18 9 18 12C18 18 12 22 12 22Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6 12C6 12 4 10 4 8C4 6 5.5 4 7 4C8.5 4 9.5 5 10 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M18 12C18 12 20 10 20 8C20 6 18.5 4 17 4C15.5 4 14.5 5 14 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
