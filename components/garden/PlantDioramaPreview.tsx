import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { Colors } from '@/constants/colors';

interface PlantDioramaPreviewProps {
  stage: number;
  size?: number;
  backgroundSource?: ImageSource | null;
  plantSource?: ImageSource | null;
  foregroundSource?: ImageSource | null;
}

const STEM_TARGETS = [0.02, 0.28, 0.48, 0.7, 0.88, 1] as const;
const CANOPY_TARGETS = [0, 0.12, 0.42, 0.72, 0.9, 1] as const;
const BLOOM_TARGETS = [0, 0, 0, 0.18, 0.78, 0.96] as const;
const FRUIT_TARGETS = [0, 0, 0, 0, 0.2, 0.92] as const;

const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedImage = Animated.createAnimatedComponent(Image);

export function PlantDioramaPreview({
  stage,
  size = 220,
  backgroundSource = null,
  plantSource = null,
  foregroundSource = null,
}: PlantDioramaPreviewProps) {
  const clampedStage = Math.min(Math.max(stage, 0), 5);
  const stemGrowth = useSharedValue(0);
  const canopyGrowth = useSharedValue(0);
  const bloomOpen = useSharedValue(0);
  const fruitOpen = useSharedValue(0);
  const driftX = useSharedValue(0);
  const driftY = useSharedValue(0);
  const shimmer = useSharedValue(0.2);

  useEffect(() => {
    stemGrowth.value = withTiming(STEM_TARGETS[clampedStage], {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
    canopyGrowth.value = withDelay(
      180,
      withTiming(CANOPY_TARGETS[clampedStage], {
        duration: 880,
        easing: Easing.out(Easing.cubic),
      })
    );
    bloomOpen.value = withDelay(
      320,
      withTiming(BLOOM_TARGETS[clampedStage], {
        duration: 700,
        easing: Easing.out(Easing.cubic),
      })
    );
    fruitOpen.value = withDelay(
      420,
      withTiming(FRUIT_TARGETS[clampedStage], {
        duration: 720,
        easing: Easing.out(Easing.cubic),
      })
    );

    driftX.value = withRepeat(
      withSequence(
        withTiming(4, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        withTiming(-3, { duration: 2600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    driftY.value = withRepeat(
      withSequence(
        withTiming(-2, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
        withTiming(2, { duration: 3000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    shimmer.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.25, { duration: 2200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [bloomOpen, canopyGrowth, clampedStage, driftX, driftY, fruitOpen, shimmer, stemGrowth]);

  const stageSurfaceStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateX: '-4deg' },
      { translateX: driftX.value * 0.18 },
      { translateY: driftY.value * 0.15 },
    ],
  }));

  const backgroundStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: driftX.value * 0.35 }, { translateY: driftY.value * 0.18 }],
  }));

  const terrariumStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: driftY.value * 0.08 }],
  }));

  const stemStyle = useAnimatedStyle(() => ({
    opacity: Math.max(stemGrowth.value, 0.08),
    transform: [
      { translateY: 50 * (1 - stemGrowth.value) },
      { scaleY: Math.max(stemGrowth.value, 0.02) },
    ],
  }));

  const canopyStyle = useAnimatedStyle(() => ({
    opacity: canopyGrowth.value,
    transform: [
      { translateY: 20 * (1 - canopyGrowth.value) },
      { scale: 0.72 + canopyGrowth.value * 0.28 },
    ],
  }));

  const bloomStyle = useAnimatedStyle(() => ({
    opacity: bloomOpen.value,
    transform: [{ scale: 0.7 + bloomOpen.value * 0.3 }],
  }));

  const fruitStyle = useAnimatedStyle(() => ({
    opacity: fruitOpen.value,
    transform: [{ scale: 0.76 + fruitOpen.value * 0.24 }],
  }));

  const glassShineStyle = useAnimatedStyle(() => ({
    opacity: shimmer.value,
  }));

  const sceneSize = { width: size, height: size };

  return (
    <AnimatedView style={[styles.root, sceneSize, stageSurfaceStyle]}>
      <AnimatedView style={[styles.backgroundLayer, backgroundStyle]}>
        {backgroundSource ? (
          <AnimatedImage source={backgroundSource} style={styles.fullFill} contentFit="cover" />
        ) : (
          <FallbackForestBackground />
        )}
      </AnimatedView>

      <View style={styles.vignette} />

      <AnimatedView style={[styles.terrariumWrap, terrariumStyle]}>
        <View style={styles.terrariumShadow} />
        <View style={styles.terrariumSphere}>
          <View style={styles.glassGlow} />
          <View style={styles.innerGround} />
          <View style={styles.soilLayer}>
            <SoilTexture />
          </View>
          <View style={styles.mossLayer} />

          <View style={styles.plantArea}>
            {plantSource ? (
              <AnimatedImage
                source={plantSource}
                style={[styles.fullFill, styles.plantImage]}
                contentFit="contain"
              />
            ) : (
              <>
                <AnimatedView style={[styles.trunkLayer, stemStyle]}>
                  <PlantTrunk stage={clampedStage} />
                </AnimatedView>
                <AnimatedView style={[styles.canopyLayer, canopyStyle]}>
                  <PlantCanopy stage={clampedStage} />
                </AnimatedView>
                <AnimatedView style={[styles.bloomLayer, bloomStyle]}>
                  <BloomCluster />
                </AnimatedView>
                <AnimatedView style={[styles.fruitLayer, fruitStyle]}>
                  <FruitCluster />
                </AnimatedView>
              </>
            )}
          </View>

          <View style={styles.glassOutline} />
          <AnimatedView style={[styles.glassShine, glassShineStyle]} />
          <View style={styles.glassEdgeBottom} />
          <View style={styles.glassCrackHint} />
        </View>
      </AnimatedView>

      <View style={styles.frontLayer}>
        {foregroundSource ? (
          <Image source={foregroundSource} style={styles.fullFill} contentFit="cover" />
        ) : (
          <>
            <BokehOrb style={styles.frontBokehLeft} tint={Colors.glowWarmStrong} />
            <BokehOrb style={styles.frontBokehRight} tint={Colors.glowMintStrong} />
            <LeafFrame position="topLeft" />
            <LeafFrame position="topRight" />
            <LeafFrame position="bottomLeft" />
            <LeafFrame position="bottomRight" />
          </>
        )}
      </View>
    </AnimatedView>
  );
}

function FallbackForestBackground() {
  return (
    <View style={styles.fullFill}>
      <LinearGradient
        colors={['#3A6F2A', '#648E32', '#A98537']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={styles.fullFill}
      />
      <View style={[styles.blurBlob, styles.blurBlobTop]} />
      <View style={[styles.blurBlob, styles.blurBlobCenter]} />
      <View style={[styles.blurBlob, styles.blurBlobBottom]} />
      <View style={styles.backgroundGlow} />
    </View>
  );
}

function SoilTexture() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 92" preserveAspectRatio="none">
      <Defs>
        <SvgLinearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5E4423" />
          <Stop offset="1" stopColor="#31210E" />
        </SvgLinearGradient>
      </Defs>
      <Path
        d="M0 38 C36 12 70 18 104 28 C136 38 164 34 200 16 V92 H0 Z"
        fill="url(#soilGrad)"
      />
      <Circle cx="28" cy="54" r="6" fill="#7F5A31" opacity={0.72} />
      <Circle cx="64" cy="48" r="7" fill="#6C4B29" opacity={0.78} />
      <Circle cx="84" cy="63" r="5" fill="#896239" opacity={0.68} />
      <Circle cx="116" cy="44" r="8" fill="#4A341C" opacity={0.8} />
      <Circle cx="138" cy="58" r="6" fill="#7C5B37" opacity={0.72} />
      <Circle cx="168" cy="48" r="9" fill="#4A341C" opacity={0.84} />
    </Svg>
  );
}

function PlantTrunk({ stage }: { stage: number }) {
  if (stage <= 1) {
    return (
      <Svg width={88} height={132} viewBox="0 0 88 132">
        <Path
          d="M44 126 C44 90 45 62 44 26"
          stroke="#5B4022"
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    );
  }

  return (
    <Svg width={120} height={152} viewBox="0 0 120 152">
      <Defs>
        <SvgLinearGradient id="trunkGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7A5630" />
          <Stop offset="1" stopColor="#513519" />
        </SvgLinearGradient>
      </Defs>
      <Path
        d="M60 150 C57 124 56 102 58 78 C60 58 62 42 61 18"
        stroke="url(#trunkGrad)"
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
      />
      {stage >= 3 && (
        <>
          <Path
            d="M60 82 C46 72 38 62 34 50"
            stroke="#6B4724"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M62 72 C76 64 84 54 90 42"
            stroke="#6B4724"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </Svg>
  );
}

function PlantCanopy({ stage }: { stage: number }) {
  const isSeed = stage === 0;

  if (isSeed) {
    return (
      <Svg width={48} height={40} viewBox="0 0 48 40">
        <Ellipse cx="24" cy="18" rx="8" ry="5" fill="#7B5A2B" />
      </Svg>
    );
  }

  if (stage === 1) {
    return (
      <Svg width={80} height={84} viewBox="0 0 80 84">
        <Path d="M40 72 C40 54 40 38 40 24" stroke={Colors.greenDark} strokeWidth={4} fill="none" />
        <Path d="M40 38 C24 26 12 26 10 38 C18 44 28 44 40 38 Z" fill="#71A54D" />
        <Path d="M40 30 C56 18 68 18 70 30 C62 36 52 36 40 30 Z" fill="#79B259" />
      </Svg>
    );
  }

  return (
    <Svg width={154} height={126} viewBox="0 0 154 126">
      <Defs>
        <SvgLinearGradient id="leafGradMain" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#7DBA45" />
          <Stop offset="0.5" stopColor="#4F8F2F" />
          <Stop offset="1" stopColor="#2D6B28" />
        </SvgLinearGradient>
        <SvgLinearGradient id="leafGradDepth" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6AAA38" />
          <Stop offset="1" stopColor="#225A1E" />
        </SvgLinearGradient>
      </Defs>
      <G opacity="0.96">
        <Circle cx="52" cy="68" r="24" fill="url(#leafGradDepth)" />
        <Circle cx="78" cy="58" r="28" fill="url(#leafGradMain)" />
        <Circle cx="102" cy="68" r="26" fill="url(#leafGradDepth)" />
        <Circle cx="66" cy="42" r="22" fill="url(#leafGradMain)" />
        <Circle cx="92" cy="40" r="21" fill="url(#leafGradDepth)" />
        <Circle cx="44" cy="48" r="18" fill="url(#leafGradMain)" />
        <Circle cx="112" cy="50" r="18" fill="url(#leafGradMain)" />
        {stage >= 4 && (
          <>
            <Circle cx="84" cy="46" r="7" fill="#C7E8A4" opacity={0.28} />
            <Circle cx="62" cy="60" r="6" fill="#D7F0B9" opacity={0.22} />
            <Circle cx="100" cy="66" r="5" fill="#CBE9A9" opacity={0.25} />
          </>
        )}
      </G>
    </Svg>
  );
}

function BloomCluster() {
  return (
    <Svg width={122} height={102} viewBox="0 0 122 102">
      <Circle cx="40" cy="54" r="7" fill="#F5D6DE" />
      <Circle cx="54" cy="42" r="8" fill="#F9D9DE" />
      <Circle cx="72" cy="52" r="7" fill="#F5D6DE" />
      <Circle cx="86" cy="40" r="6" fill="#F9D9DE" />
      <Circle cx="64" cy="62" r="7" fill="#F9D9DE" />
    </Svg>
  );
}

function FruitCluster() {
  return (
    <Svg width={132} height={112} viewBox="0 0 132 112">
      <Circle cx="36" cy="70" r="8" fill="#E96F78" />
      <Circle cx="58" cy="50" r="9" fill="#F2C45F" />
      <Circle cx="82" cy="66" r="8" fill="#DF646A" />
      <Circle cx="96" cy="48" r="7" fill="#F4CE6D" />
      <Path d="M36 62 L40 56" stroke={Colors.greenDark} strokeWidth={2} strokeLinecap="round" />
      <Path d="M58 41 L62 35" stroke={Colors.greenDark} strokeWidth={2} strokeLinecap="round" />
      <Path d="M82 58 L86 52" stroke={Colors.greenDark} strokeWidth={2} strokeLinecap="round" />
      <Path d="M96 40 L99 34" stroke={Colors.greenDark} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function LeafFrame({ position }: { position: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' }) {
  const style =
    position === 'topLeft'
      ? styles.frameTopLeft
      : position === 'topRight'
      ? styles.frameTopRight
      : position === 'bottomLeft'
      ? styles.frameBottomLeft
      : styles.frameBottomRight;

  return (
    <View style={style}>
      <Svg width={92} height={92} viewBox="0 0 92 92">
        <Path
          d="M78 12 C48 4 18 22 10 52 C38 58 68 42 78 12 Z"
          fill="#245D21"
          opacity={0.88}
        />
        <Path
          d="M54 18 C34 18 18 34 14 50 C30 54 54 48 66 34 Z"
          fill="#39752B"
          opacity={0.76}
        />
      </Svg>
    </View>
  );
}

function BokehOrb({ style, tint }: { style: object; tint: string }) {
  return <View style={[style, { backgroundColor: tint }]} />;
}

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: '#6D8E3C',
  },
  fullFill: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  blurBlob: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 214, 111, 0.18)',
  },
  blurBlobTop: {
    top: -20,
    left: 12,
    width: 160,
    height: 96,
  },
  blurBlobCenter: {
    top: 72,
    right: 18,
    width: 124,
    height: 72,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  blurBlobBottom: {
    bottom: -4,
    left: 34,
    width: 180,
    height: 96,
    backgroundColor: 'rgba(250, 193, 72, 0.28)',
  },
  backgroundGlow: {
    position: 'absolute',
    bottom: 10,
    left: 58,
    width: 104,
    height: 60,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 214, 111, 0.34)',
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 34, 10, 0.06)',
  },
  terrariumWrap: {
    position: 'absolute',
    left: '50%',
    bottom: 20,
    marginLeft: -82,
    width: 164,
    height: 164,
    alignItems: 'center',
    justifyContent: 'center',
  },
  terrariumShadow: {
    position: 'absolute',
    bottom: -2,
    width: 126,
    height: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(32, 24, 11, 0.22)',
  },
  terrariumSphere: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.58)',
    overflow: 'hidden',
  },
  glassGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  innerGround: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 44,
    height: 16,
    borderRadius: 999,
    backgroundColor: '#5EA13F',
    opacity: 0.78,
  },
  soilLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 72,
  },
  mossLayer: {
    position: 'absolute',
    left: 22,
    right: 22,
    bottom: 54,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#73B348',
  },
  plantArea: {
    position: 'absolute',
    left: 18,
    right: 18,
    top: 18,
    bottom: 30,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  plantImage: {
    bottom: -2,
  },
  trunkLayer: {
    position: 'absolute',
    bottom: 8,
    width: 120,
    height: 152,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  canopyLayer: {
    position: 'absolute',
    top: 4,
    width: 154,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloomLayer: {
    position: 'absolute',
    top: 22,
    width: 122,
    height: 102,
  },
  fruitLayer: {
    position: 'absolute',
    top: 28,
    width: 132,
    height: 112,
  },
  glassOutline: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 82,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
  },
  glassShine: {
    position: 'absolute',
    top: 12,
    left: 26,
    width: 24,
    height: 102,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.22)',
    transform: [{ rotate: '12deg' }],
  },
  glassEdgeBottom: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  glassCrackHint: {
    position: 'absolute',
    right: 22,
    top: 46,
    width: 34,
    height: 34,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    transform: [{ rotate: '24deg' }],
    opacity: 0.5,
  },
  frontLayer: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  frontBokehLeft: {
    position: 'absolute',
    bottom: 10,
    left: 42,
    width: 78,
    height: 42,
    borderRadius: 999,
  },
  frontBokehRight: {
    position: 'absolute',
    bottom: 18,
    right: 30,
    width: 58,
    height: 34,
    borderRadius: 999,
  },
  frameTopLeft: {
    position: 'absolute',
    top: -8,
    left: -6,
  },
  frameTopRight: {
    position: 'absolute',
    top: -8,
    right: -4,
    transform: [{ scaleX: -1 }],
  },
  frameBottomLeft: {
    position: 'absolute',
    bottom: -6,
    left: -4,
    transform: [{ rotate: '12deg' }],
  },
  frameBottomRight: {
    position: 'absolute',
    bottom: -8,
    right: -4,
    transform: [{ scaleX: -1 }, { rotate: '14deg' }],
  },
});
