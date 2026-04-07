import { Colors } from '@/constants/colors';
import Svg, { Path, Ellipse, Circle, Rect } from 'react-native-svg';

interface PetVisualProps {
  stage: number; // 0-3
  petId?: string;
  size?: number;
}

// Stage 0: Baby
function ShibaBaby() {
  return (
    <>
      {/* Body (round) */}
      <Ellipse cx="100" cy="130" rx="28" ry="24" fill={Colors.sun} />
      {/* Head */}
      <Circle cx="100" cy="95" r="22" fill={Colors.sun} />
      {/* Ears */}
      <Path d="M82 82 L78 62 L92 78Z" fill={Colors.primaryDark} />
      <Path d="M118 82 L122 62 L108 78Z" fill={Colors.primaryDark} />
      {/* Inner ears */}
      <Path d="M84 80 L82 68 L90 78Z" fill={Colors.roseLight} opacity={0.6} />
      <Path d="M116 80 L118 68 L110 78Z" fill={Colors.roseLight} opacity={0.6} />
      {/* Eyes (big, round baby eyes) */}
      <Circle cx="91" cy="92" r="4" fill={Colors.text} />
      <Circle cx="109" cy="92" r="4" fill={Colors.text} />
      <Circle cx="92.5" cy="90.5" r="1.5" fill="white" />
      <Circle cx="110.5" cy="90.5" r="1.5" fill="white" />
      {/* Nose */}
      <Ellipse cx="100" cy="100" rx="3" ry="2" fill={Colors.text} />
      {/* Mouth */}
      <Path d="M97 103 Q100 106 103 103" stroke={Colors.text} strokeWidth={1.2} fill="none" />
      {/* Tiny legs */}
      <Rect x="80" y="148" width="8" height="10" rx="4" fill={Colors.sun} />
      <Rect x="112" y="148" width="8" height="10" rx="4" fill={Colors.sun} />
      {/* Tail */}
      <Path d="M126 120 Q135 115 130 108" stroke={Colors.sun} strokeWidth={4} fill="none" strokeLinecap="round" />
    </>
  );
}

// Stage 1: Puppy/Child
function ShibaChild() {
  return (
    <>
      {/* Body */}
      <Ellipse cx="100" cy="130" rx="32" ry="28" fill={Colors.sun} />
      {/* White belly */}
      <Ellipse cx="100" cy="138" rx="18" ry="16" fill="white" opacity={0.6} />
      {/* Head */}
      <Circle cx="100" cy="88" r="26" fill={Colors.sun} />
      {/* White face marking */}
      <Path d="M87 92 Q100 110 113 92 Q100 85 87 92Z" fill="white" opacity={0.5} />
      {/* Ears */}
      <Path d="M78 78 L72 52 L90 72Z" fill={Colors.primaryDark} />
      <Path d="M122 78 L128 52 L110 72Z" fill={Colors.primaryDark} />
      <Path d="M80 76 L76 58 L88 72Z" fill={Colors.roseLight} opacity={0.5} />
      <Path d="M120 76 L124 58 L112 72Z" fill={Colors.roseLight} opacity={0.5} />
      {/* Eyes */}
      <Circle cx="89" cy="86" r="3.5" fill={Colors.text} />
      <Circle cx="111" cy="86" r="3.5" fill={Colors.text} />
      <Circle cx="90.2" cy="84.8" r="1.2" fill="white" />
      <Circle cx="112.2" cy="84.8" r="1.2" fill="white" />
      {/* Nose */}
      <Ellipse cx="100" cy="95" rx="3.5" ry="2.5" fill={Colors.text} />
      {/* Happy mouth */}
      <Path d="M94 99 Q100 104 106 99" stroke={Colors.text} strokeWidth={1.2} fill="none" />
      {/* Legs */}
      <Rect x="76" y="152" width="10" height="14" rx="5" fill={Colors.sun} />
      <Rect x="114" y="152" width="10" height="14" rx="5" fill={Colors.sun} />
      {/* Tail (curled) */}
      <Path d="M130 118 Q142 110 138 98 Q136 92 132 96" stroke={Colors.sun} strokeWidth={5} fill="none" strokeLinecap="round" />
    </>
  );
}

// Stage 2: Adult
function ShibaAdult() {
  return (
    <>
      {/* Body */}
      <Ellipse cx="100" cy="128" rx="36" ry="32" fill={Colors.sun} />
      {/* White belly */}
      <Ellipse cx="100" cy="138" rx="22" ry="18" fill="white" opacity={0.5} />
      {/* Head */}
      <Circle cx="100" cy="82" r="28" fill={Colors.sun} />
      {/* White face */}
      <Path d="M84 88 Q100 108 116 88 Q100 78 84 88Z" fill="white" opacity={0.4} />
      {/* Ears */}
      <Path d="M76 72 L68 42 L90 66Z" fill={Colors.primaryDark} />
      <Path d="M124 72 L132 42 L110 66Z" fill={Colors.primaryDark} />
      <Path d="M78 70 L73 48 L88 66Z" fill={Colors.roseLight} opacity={0.5} />
      <Path d="M122 70 L127 48 L112 66Z" fill={Colors.roseLight} opacity={0.5} />
      {/* Eyes (confident) */}
      <Ellipse cx="88" cy="80" rx="3" ry="3.5" fill={Colors.text} />
      <Ellipse cx="112" cy="80" rx="3" ry="3.5" fill={Colors.text} />
      <Circle cx="89" cy="79" r="1" fill="white" />
      <Circle cx="113" cy="79" r="1" fill="white" />
      {/* Nose */}
      <Ellipse cx="100" cy="90" rx="4" ry="3" fill={Colors.text} />
      {/* Slight smile */}
      <Path d="M93 95 Q100 100 107 95" stroke={Colors.text} strokeWidth={1.5} fill="none" />
      {/* Front legs */}
      <Rect x="72" y="154" width="12" height="16" rx="6" fill={Colors.sun} />
      <Rect x="116" y="154" width="12" height="16" rx="6" fill={Colors.sun} />
      {/* Tail */}
      <Path d="M134 114 Q148 104 144 88 Q142 82 136 86" stroke={Colors.sun} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* Collar */}
      <Path d="M78 100 Q100 108 122 100" stroke={Colors.rose} strokeWidth={3} fill="none" />
    </>
  );
}

// Stage 3: King
function ShibaKing() {
  return (
    <>
      {/* Body */}
      <Ellipse cx="100" cy="132" rx="36" ry="32" fill={Colors.sun} />
      {/* White belly */}
      <Ellipse cx="100" cy="142" rx="22" ry="18" fill="white" opacity={0.5} />
      {/* Cape */}
      <Path d="M68 105 Q60 140 72 165 L128 165 Q140 140 132 105Z" fill={Colors.lavender} opacity={0.3} />
      {/* Head */}
      <Circle cx="100" cy="82" r="28" fill={Colors.sun} />
      {/* White face */}
      <Path d="M84 88 Q100 108 116 88 Q100 78 84 88Z" fill="white" opacity={0.4} />
      {/* Ears */}
      <Path d="M76 72 L68 42 L90 66Z" fill={Colors.primaryDark} />
      <Path d="M124 72 L132 42 L110 66Z" fill={Colors.primaryDark} />
      {/* Crown */}
      <Path d="M80 58 L85 40 L92 52 L100 32 L108 52 L115 40 L120 58Z" fill={Colors.primary} />
      <Circle cx="100" cy="36" r="3" fill={Colors.sun} />
      <Circle cx="88" cy="44" r="2" fill={Colors.rose} />
      <Circle cx="112" cy="44" r="2" fill={Colors.lavender} />
      {/* Eyes (wise) */}
      <Ellipse cx="88" cy="80" rx="3" ry="3.5" fill={Colors.text} />
      <Ellipse cx="112" cy="80" rx="3" ry="3.5" fill={Colors.text} />
      <Circle cx="89" cy="79" r="1" fill="white" />
      <Circle cx="113" cy="79" r="1" fill="white" />
      {/* Nose */}
      <Ellipse cx="100" cy="90" rx="4" ry="3" fill={Colors.text} />
      {/* Gentle smile */}
      <Path d="M92 96 Q100 102 108 96" stroke={Colors.text} strokeWidth={1.5} fill="none" />
      {/* Legs */}
      <Rect x="72" y="158" width="12" height="14" rx="6" fill={Colors.sun} />
      <Rect x="116" y="158" width="12" height="14" rx="6" fill={Colors.sun} />
      {/* Tail */}
      <Path d="M134 118 Q148 108 144 92 Q142 86 136 90" stroke={Colors.sun} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* Royal collar */}
      <Path d="M76 100 Q100 110 124 100" stroke={Colors.primary} strokeWidth={4} fill="none" />
      <Circle cx="100" cy="106" r="3" fill={Colors.sun} />
    </>
  );
}

const shibaStages = [ShibaBaby, ShibaChild, ShibaAdult, ShibaKing];

export function PetVisual({ stage, size = 120 }: PetVisualProps) {
  const clampedStage = Math.min(Math.max(stage, 0), 3);
  const StageComponent = shibaStages[clampedStage];

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <StageComponent />
    </Svg>
  );
}
