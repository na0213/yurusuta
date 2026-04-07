import { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { Button } from '@/components/ui';
import { BadgeDisplay } from '@/components/ui/BadgeDisplay';
import { CheckCircleIcon, MapJapanIcon } from '@/components/icons';
import { PlantVisual } from '@/components/garden/PlantVisual';
import { PetVisual } from '@/components/garden/PetVisual';
import type { Badge } from '@/types';

// ── Types ────────────────────────────────────────────────────────────────

export interface AchievementEvent {
  type: 'challenge_complete' | 'stage_up' | 'badge';
  data: ChallengeCompleteData | StageUpData | BadgeData;
}

interface ChallengeCompleteData {
  actionText: string;
}

interface StageUpData {
  theme: 'plant' | 'pet' | 'japan_trip';
  itemName: string;
  prevStage: number;
  newStage: number;
  newStageName: string;
  pointsToNext: number;
  nextStageName: string;
  /** Previous location label (japan_trip before/after) */
  prevItemName?: string;
}

interface BadgeData {
  badge: Badge;
}

interface AchievementModalProps {
  event: AchievementEvent;
  onClose: () => void;
}

// ── Challenge Complete View ──────────────────────────────────────────────

function ChallengeCompleteView({
  data,
  onClose,
}: {
  data: ChallengeCompleteData;
  onClose: () => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(onClose, 800);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [onClose]);

  return (
    <TouchableOpacity
      style={ccStyles.container}
      activeOpacity={1}
      onPress={onClose}
    >
      <View style={ccStyles.content}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <CheckCircleIcon width={48} height={48} color={Colors.green} />
        </Animated.View>

        <Animated.View entering={FadeIn.duration(300).delay(200)}>
          <Text style={ccStyles.title}>やったね！</Text>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(300).delay(300)}>
          <Text style={ccStyles.actionText} numberOfLines={3}>
            {data.actionText}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(300).delay(400)}>
          <View style={ccStyles.ptBadge}>
            <Text style={ccStyles.ptText}>+1 pt</Text>
          </View>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

const ccStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: Colors.greenDark,
  },
  actionText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 22,
  },
  ptBadge: {
    backgroundColor: Colors.greenLight,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  ptText: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.greenDark,
  },
});

// ── Stage Up View ────────────────────────────────────────────────────────

function StageUpView({
  data,
  onClose,
}: {
  data: StageUpData;
  onClose: () => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const glowScale = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    glowScale.value = withTiming(2, { duration: 600, easing: Easing.out(Easing.ease) });
    glowOpacity.value = withSequence(
      withTiming(0.4, { duration: 300 }),
      withTiming(0, { duration: 300 })
    );
    timerRef.current = setTimeout(onClose, 2000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [glowOpacity, glowScale, onClose]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  const themeColor =
    data.theme === 'plant'
      ? Colors.greenLight
      : data.theme === 'pet'
      ? Colors.sunLight
      : Colors.skyLight;

  const renderVisual = (stage: number) => {
    if (data.theme === 'plant') {
      return <PlantVisual stage={stage} size={72} />;
    }
    if (data.theme === 'pet') {
      return <PetVisual stage={stage} size={72} />;
    }
    return null;
  };

  return (
    <TouchableOpacity
      style={[suStyles.container, { backgroundColor: `${themeColor}F5` }]}
      activeOpacity={1}
      onPress={onClose}
    >
      <View style={suStyles.content}>
        {/* Glow effect */}
        <Animated.View style={[suStyles.glow, glowStyle]} />

        {/* Before → After visuals */}
        {data.theme === 'japan_trip' && (
          <Animated.View
            entering={FadeInDown.duration(400).delay(100)}
            style={suStyles.visualRow}
          >
            <View style={suStyles.japanCol}>
              <View style={suStyles.visualCircle}>
                <MapJapanIcon width={40} height={40} color={Colors.primary} />
              </View>
              <Text style={suStyles.japanLabel} numberOfLines={2}>
                {data.prevItemName ?? ''}
              </Text>
            </View>
            <Animated.View entering={FadeIn.duration(300).delay(400)}>
              <Text style={suStyles.arrow}>→</Text>
            </Animated.View>
            <View style={suStyles.japanCol}>
              <View style={suStyles.visualCircle}>
                <MapJapanIcon width={40} height={40} color={Colors.primary} />
              </View>
              <Text style={suStyles.japanLabel} numberOfLines={2}>
                {data.itemName}
              </Text>
            </View>
          </Animated.View>
        )}
        {data.theme !== 'japan_trip' && (
          <Animated.View
            entering={FadeInDown.duration(400).delay(100)}
            style={suStyles.visualRow}
          >
            <View style={suStyles.visualCircle}>{renderVisual(data.prevStage)}</View>
            <Animated.View entering={FadeIn.duration(300).delay(400)}>
              <Text style={suStyles.arrow}>→</Text>
            </Animated.View>
            <View style={suStyles.visualCircle}>{renderVisual(data.newStage)}</View>
          </Animated.View>
        )}

        <Animated.View entering={FadeIn.duration(300).delay(500)}>
          <Text style={suStyles.title}>
            {data.theme === 'japan_trip'
              ? `${data.itemName}に到着した！`
              : `${data.itemName}が${data.newStageName}になった！`}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(300).delay(700)}>
          <Text style={suStyles.subtitle}>
            あと{data.pointsToNext}ptで{data.nextStageName}
          </Text>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

const suStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  glow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.sunLight,
  },
  visualRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  japanCol: {
    alignItems: 'center',
    maxWidth: 120,
    gap: 6,
  },
  japanLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
  },
  visualCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    fontFamily: Fonts.display,
    fontSize: 24,
    color: Colors.textLight,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Colors.greenDark,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
  },
});

// ── Badge View ───────────────────────────────────────────────────────────

function BadgeView({
  data,
  onClose,
}: {
  data: BadgeData;
  onClose: () => void;
}) {
  return (
    <View style={bdStyles.container}>
      <View style={bdStyles.content}>
        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <Text style={bdStyles.header}>新しいバッジを獲得！</Text>
        </Animated.View>

        <Animated.View
          entering={FadeIn.duration(500).delay(300)}
          style={[bdStyles.badgeGlow, { shadowColor: data.badge.color }]}
        >
          <BadgeDisplay badge={data.badge} earned={true} size="large" iconOnly />
        </Animated.View>

        <Animated.View entering={FadeIn.duration(300).delay(600)}>
          <Text style={bdStyles.badgeName}>{data.badge.name}</Text>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(300).delay(700)}>
          <Text style={bdStyles.badgeDesc}>{data.badge.description}</Text>
        </Animated.View>

        {data.badge.specialMessage && (
          <Animated.View entering={FadeIn.duration(400).delay(900)}>
            <Text style={bdStyles.specialMessage}>
              {data.badge.specialMessage}
            </Text>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.duration(300).delay(1000)}>
          <Button
            label="ありがとう"
            onPress={onClose}
            variant="primary"
          />
        </Animated.View>
      </View>
    </View>
  );
}

const bdStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  header: {
    fontFamily: Fonts.displayMedium,
    fontSize: 14,
    color: Colors.text,
  },
  badgeGlow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 56,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    ...Platform.select({
      android: { elevation: 14 },
      default: {},
    }),
  },
  badgeName: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  badgeDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
  },
  specialMessage: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primaryDark,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
  },
});

// ── Main Modal ───────────────────────────────────────────────────────────

export function AchievementModal({ event, onClose }: AchievementModalProps) {
  const bgOpacity = useSharedValue(0);

  useEffect(() => {
    bgOpacity.value = withTiming(1, { duration: 250 });
  }, [bgOpacity]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  const handleClose = () => {
    bgOpacity.value = withTiming(0, { duration: 200 });
    setTimeout(onClose, 200);
  };

  return (
    <Animated.View style={[modalStyles.overlay, backdropStyle]}>
      {event.type === 'challenge_complete' && (
        <ChallengeCompleteView
          data={event.data as ChallengeCompleteData}
          onClose={handleClose}
        />
      )}
      {event.type === 'stage_up' && (
        <StageUpView
          data={event.data as StageUpData}
          onClose={handleClose}
        />
      )}
      {event.type === 'badge' && (
        <BadgeView
          data={event.data as BadgeData}
          onClose={handleClose}
        />
      )}
    </Animated.View>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
});
