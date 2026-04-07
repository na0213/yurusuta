import Svg, { Path, Circle } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function GearIcon({ width = 24, height = 24, color = '#3A3530' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={2} />
      <Path
        d="M19.4 15C19.7 14.4 19.9 13.7 20 13L22 12L20 11C19.9 10.3 19.7 9.6 19.4 9L20.4 7.4L18.6 5.6L17 6.6C16.4 6.3 15.7 6.1 15 6L14 4L10 4L9 6C8.3 6.1 7.6 6.3 7 6.6L5.4 5.6L3.6 7.4L4.6 9C4.3 9.6 4.1 10.3 4 11L2 12L4 13C4.1 13.7 4.3 14.4 4.6 15L3.6 16.6L5.4 18.4L7 17.4C7.6 17.7 8.3 17.9 9 18L10 20H14L15 18C15.7 17.9 16.4 17.7 17 17.4L18.6 18.4L20.4 16.6L19.4 15Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
