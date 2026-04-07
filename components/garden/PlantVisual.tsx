import { Colors } from '@/constants/colors';
import Svg, { Path, Ellipse, Circle, Rect, Defs, LinearGradient, Stop } from 'react-native-svg';

interface PlantVisualProps {
  stage: number; // 0-5
  size?: number;
  plantId?: string;
}

// Shared pot component path
function PotPaths({ color }: { color: string }) {
  return (
    <>
      {/* Pot rim */}
      <Rect x="55" y="155" width="90" height="8" rx="3" fill={color} />
      {/* Pot body (trapezoid via path) */}
      <Path
        d="M62 163 L78 192 L122 192 L138 163 Z"
        fill={color}
        opacity={0.85}
      />
    </>
  );
}

// Soil surface
function SoilPath() {
  return (
    <Ellipse cx="100" cy="155" rx="42" ry="6" fill="#8B6914" opacity={0.5} />
  );
}

// Stage 0: Seed in soil
function Stage0() {
  return (
    <>
      <SoilPath />
      {/* Single seed */}
      <Ellipse cx="100" cy="148" rx="6" ry="4" fill={Colors.primaryDark} opacity={0.7} />
      {/* Tiny crack on seed */}
      <Path d="M97 148 L100 145" stroke={Colors.greenDark} strokeWidth={1} opacity={0.5} />
    </>
  );
}

// Stage 1: Small sprout
function Stage1() {
  return (
    <>
      <SoilPath />
      {/* Stem */}
      <Path
        d="M100 155 Q98 140 100 125"
        stroke={Colors.green}
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      />
      {/* Small leaf */}
      <Path
        d="M100 130 Q110 125 108 135 Q105 132 100 130Z"
        fill={Colors.green}
        opacity={0.8}
      />
    </>
  );
}

// Stage 2: Stem with leaves
function Stage2() {
  return (
    <>
      <SoilPath />
      {/* Main stem */}
      <Path
        d="M100 155 Q99 135 100 105"
        stroke={Colors.green}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <Path
        d="M100 130 Q82 118 78 128 Q84 133 100 130Z"
        fill={Colors.green}
      />
      {/* Right leaf */}
      <Path
        d="M100 120 Q118 108 122 118 Q116 123 100 120Z"
        fill={Colors.green}
      />
      {/* Small top leaves */}
      <Path
        d="M100 108 Q94 100 96 107Z"
        fill={Colors.greenDark}
        opacity={0.6}
      />
      <Path
        d="M100 108 Q106 100 104 107Z"
        fill={Colors.greenDark}
        opacity={0.6}
      />
    </>
  );
}

// Stage 3: Tall stem with bud
function Stage3() {
  return (
    <>
      <SoilPath />
      {/* Main stem */}
      <Path
        d="M100 155 Q99 125 100 80"
        stroke={Colors.green}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <Path
        d="M100 135 Q78 120 75 132 Q82 137 100 135Z"
        fill={Colors.green}
      />
      {/* Right leaf */}
      <Path
        d="M100 120 Q122 108 125 118 Q118 125 100 120Z"
        fill={Colors.green}
      />
      {/* Bud */}
      <Ellipse cx="100" cy="72" rx="8" ry="12" fill={Colors.greenDark} opacity={0.8} />
      {/* Bud sepal lines */}
      <Path d="M94 78 Q100 65 106 78" stroke={Colors.green} strokeWidth={1.5} fill="none" />
    </>
  );
}

// Stage 4: Flower blooming
function Stage4() {
  return (
    <>
      <SoilPath />
      {/* Main stem */}
      <Path
        d="M100 155 Q99 120 100 70"
        stroke={Colors.green}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <Path
        d="M100 135 Q76 122 73 133 Q80 138 100 135Z"
        fill={Colors.green}
      />
      <Path
        d="M100 118 Q124 105 127 115 Q120 122 100 118Z"
        fill={Colors.green}
      />
      {/* Flower petals (5 petals in radial pattern) */}
      <Ellipse cx="100" cy="48" rx="8" ry="16" fill={Colors.rose} opacity={0.85} />
      <Ellipse cx="100" cy="48" rx="8" ry="16" fill={Colors.rose} opacity={0.85}
        transform="rotate(72, 100, 60)" />
      <Ellipse cx="100" cy="48" rx="8" ry="16" fill={Colors.rose} opacity={0.85}
        transform="rotate(144, 100, 60)" />
      <Ellipse cx="100" cy="48" rx="8" ry="16" fill={Colors.roseLight} opacity={0.75}
        transform="rotate(216, 100, 60)" />
      <Ellipse cx="100" cy="48" rx="8" ry="16" fill={Colors.roseLight} opacity={0.75}
        transform="rotate(288, 100, 60)" />
      {/* Flower center */}
      <Circle cx="100" cy="60" r="6" fill={Colors.sun} />
    </>
  );
}

// Stage 5: Flower with fruits
function Stage5() {
  return (
    <>
      <SoilPath />
      {/* Main stem */}
      <Path
        d="M100 155 Q99 120 100 70"
        stroke={Colors.green}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      {/* Left branch with fruit */}
      <Path
        d="M100 130 Q80 120 75 125"
        stroke={Colors.green}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx="72" cy="126" r="7" fill={Colors.rose} />
      <Path d="M72 119 L74 115" stroke={Colors.green} strokeWidth={1.5} strokeLinecap="round" />
      {/* Right branch with fruit */}
      <Path
        d="M100 115 Q120 105 125 110"
        stroke={Colors.green}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx="128" cy="111" r="7" fill={Colors.rose} />
      <Path d="M128 104 L130 100" stroke={Colors.green} strokeWidth={1.5} strokeLinecap="round" />
      {/* Leaves */}
      <Path
        d="M100 140 Q80 130 78 138 Q84 143 100 140Z"
        fill={Colors.green}
      />
      <Path
        d="M100 105 Q120 95 122 103 Q116 108 100 105Z"
        fill={Colors.green}
      />
      {/* Smaller flower on top */}
      <Ellipse cx="100" cy="55" rx="5" ry="10" fill={Colors.roseLight} opacity={0.7} />
      <Ellipse cx="100" cy="55" rx="5" ry="10" fill={Colors.roseLight} opacity={0.7}
        transform="rotate(72, 100, 62)" />
      <Ellipse cx="100" cy="55" rx="5" ry="10" fill={Colors.roseLight} opacity={0.7}
        transform="rotate(144, 100, 62)" />
      <Ellipse cx="100" cy="55" rx="5" ry="10" fill={Colors.roseLight} opacity={0.7}
        transform="rotate(216, 100, 62)" />
      <Ellipse cx="100" cy="55" rx="5" ry="10" fill={Colors.roseLight} opacity={0.7}
        transform="rotate(288, 100, 62)" />
      <Circle cx="100" cy="62" r="5" fill={Colors.sun} />
      {/* Bottom fruit */}
      <Path
        d="M100 148 Q95 145 92 150"
        stroke={Colors.green}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx="90" cy="151" r="5" fill={Colors.sun} opacity={0.8} />
    </>
  );
}

const stageComponents = [Stage0, Stage1, Stage2, Stage3, Stage4, Stage5];

export function PlantVisual({ stage, size = 120 }: PlantVisualProps) {
  const clampedStage = Math.min(Math.max(stage, 0), 5);
  const StageComponent = stageComponents[clampedStage];

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <LinearGradient id="potGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={Colors.primaryDark} stopOpacity="1" />
          <Stop offset="1" stopColor="#6B4E0A" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <PotPaths color={Colors.primaryDark} />
      <StageComponent />
    </Svg>
  );
}
