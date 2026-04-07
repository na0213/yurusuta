import Svg, { Path } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function MoonIcon({ width = 24, height = 24, color = '#9E8EBE' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 12.79C20.8427 14.4922 20.2039 16.1144 19.1582 17.4668C18.1126 18.8192 16.7035 19.8458 15.1001 20.4265C13.4967 21.0073 11.7627 21.1181 10.0995 20.7461C8.43626 20.3741 6.91574 19.5345 5.71 18.33C4.50426 17.1243 3.66465 15.6037 3.29265 13.9405C2.92064 12.2773 3.03143 10.5433 3.61215 8.93993C4.19287 7.33656 5.21948 5.92748 6.57188 4.88183C7.92428 3.83617 9.54648 3.19743 11.2487 3.04C10.2518 4.39499 9.79998 6.07299 9.97982 7.74316C10.1597 9.41334 10.9586 10.9538 12.2215 12.0616C13.4845 13.1694 15.1196 13.7724 16.7994 13.7558C18.4793 13.7392 20.1018 13.1041 21.34 11.972C21.3467 12.2415 21.34 12.5147 21.3 12.79H21Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
