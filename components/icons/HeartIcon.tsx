import Svg, { Path } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function HeartIcon({ width = 24, height = 24, color = '#C98B8B' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20.84 4.61C20.3292 4.09944 19.7228 3.69474 19.0554 3.41839C18.3879 3.14204 17.6725 3 16.95 3C16.2275 3 15.5121 3.14204 14.8446 3.41839C14.1772 3.69474 13.5708 4.09944 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9996 7.05 2.9996C5.59096 2.9996 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.54959 7.04097 1.54959 8.5C1.54959 9.95903 2.1283 11.3583 3.16 12.39L4.22 13.45L12 21.23L19.78 13.45L20.84 12.39C21.3506 11.8792 21.7553 11.2728 22.0316 10.6054C22.308 9.93789 22.45 9.22248 22.45 8.5C22.45 7.77752 22.308 7.06211 22.0316 6.39462C21.7553 5.72712 21.3506 5.12076 20.84 4.61Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
