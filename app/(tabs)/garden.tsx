import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, ProgressBar, Annotation, BadgeDisplay } from '@/components/ui';
import {
  TargetIcon,
  FlowerIcon,
  ShieldHeartIcon,
  LockIcon,
  MapJapanIcon,
} from '@/components/icons';
import { useGardenStore } from '@/store/useGardenStore';
import { PLANTS } from '@/constants/plants';
import { PETS } from '@/constants/pets';
import { PREFECTURES } from '@/constants/japan';
import { BADGES } from '@/constants/badges';
import { PlantVisual } from '@/components/garden/PlantVisual';
import { PetVisual } from '@/components/garden/PetVisual';
import { GrowthAnimation } from '@/components/garden/GrowthAnimation';

// ─── Segment Control ───────────────────────────────────────────────────

const SEGMENTS = ['成長', 'コレクション', 'バッジ'] as const;
type SegmentKey = (typeof SEGMENTS)[number];

interface SegmentControlProps {
  selected: SegmentKey;
  onSelect: (key: SegmentKey) => void;
}

function SegmentControl({ selected, onSelect }: SegmentControlProps) {
  return (
    <View style={segStyles.container}>
      {SEGMENTS.map((seg) => {
        const isActive = seg === selected;
        return (
          <TouchableOpacity
            key={seg}
            style={[segStyles.tab, isActive && segStyles.tabActive]}
            onPress={() => onSelect(seg)}
            activeOpacity={0.7}
          >
            <Text style={[segStyles.tabText, isActive && segStyles.tabTextActive]}>
              {seg}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const segStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.primaryLighter,
    borderRadius: 20,
    padding: 3,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 18,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.textLight,
  },
  tabTextActive: {
    color: Colors.text,
  },
});

// ─── Stage Indicator (Plant) ───────────────────────────────────────────

interface StageIndicatorProps {
  currentStage: number;
  stageCount: number;
  stageNames: string[];
}

function StageIndicator({ currentStage, stageCount, stageNames }: StageIndicatorProps) {
  return (
    <View style={stageStyles.container}>
      <View style={stageStyles.dotsRow}>
        {Array.from({ length: stageCount }).map((_, i) => {
          const reached = i < currentStage;
          const isCurrent = i === currentStage;
          const dotStyle = reached
            ? stageStyles.dotReached
            : isCurrent
            ? stageStyles.dotCurrent
            : stageStyles.dotFuture;
          return (
            <View key={i} style={stageStyles.dotWrapper}>
              {i > 0 && (
                <View
                  style={[
                    stageStyles.line,
                    { backgroundColor: reached ? Colors.green : Colors.border },
                  ]}
                />
              )}
              <View style={[stageStyles.dot, dotStyle]}>
                {reached && (
                  <View style={stageStyles.dotInner} />
                )}
                {isCurrent && (
                  <View style={stageStyles.dotCurrentInner} />
                )}
              </View>
            </View>
          );
        })}
      </View>
      <View style={stageStyles.namesRow}>
        {stageNames.map((name, i) => (
          <Text key={i} style={stageStyles.stageName}>{name}</Text>
        ))}
      </View>
    </View>
  );
}

const stageStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    width: 16,
    height: 2,
    borderRadius: 1,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotReached: {
    backgroundColor: Colors.green,
  },
  dotCurrent: {
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.primaryDark,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  dotFuture: {
    backgroundColor: Colors.primaryLighter,
    opacity: 0.4,
  },
  dotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
    opacity: 0.6,
  },
  dotCurrentInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    opacity: 0.8,
  },
  namesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  stageName: {
    width: 28,
    fontFamily: Fonts.bodyLight,
    fontSize: 8,
    color: Colors.textLight,
    textAlign: 'center',
  },
});

// ─── Points Info Card ──────────────────────────────────────────────────

interface PointsInfoCardProps {
  pointsToNext: number;
  totalPoints: number;
  progress: number;
}

function PointsInfoCard({ pointsToNext, totalPoints, progress }: PointsInfoCardProps) {
  return (
    <Card>
      <View style={pStyles.row}>
        <View style={pStyles.left}>
          <Text style={pStyles.nextLabel}>次の成長まで</Text>
          <Text style={pStyles.nextValue}>あと{pointsToNext}pt</Text>
        </View>
        <View style={pStyles.right}>
          <Text style={pStyles.totalLabel}>累計</Text>
          <Text style={pStyles.totalValue}>{totalPoints}pt</Text>
        </View>
      </View>
      <View style={pStyles.barWrap}>
        <ProgressBar progress={progress} color={Colors.green} height={8} />
      </View>
    </Card>
  );
}

const pStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  left: {
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 2,
  },
  nextLabel: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.textLight,
  },
  nextValue: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.greenDark,
  },
  totalLabel: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.textLight,
  },
  totalValue: {
    fontFamily: Fonts.displayMedium,
    fontSize: 14,
    color: Colors.primaryDark,
  },
  barWrap: {
    marginTop: 2,
  },
});

// ─── Today's Breakdown Card ────────────────────────────────────────────

function TodayBreakdownCard() {
  // Static display as per spec — actual data would come from store
  const rows = [
    { icon: <TargetIcon width={14} height={14} color={Colors.greenDark} />, label: 'ゆるチャレンジ達成', points: '+1pt', active: true },
    { icon: <FlowerIcon width={14} height={14} color={Colors.greenDark} />, label: 'できたこと記録', points: '+0.5pt', active: true },
    { icon: <ShieldHeartIcon width={14} height={14} color={Colors.textLight} />, label: '自分責めリセット', points: '—', active: false },
  ];

  return (
    <Card>
      <Text style={bStyles.title}>今日のポイント内訳</Text>
      {rows.map((row, i) => (
        <View key={i} style={bStyles.row}>
          <View style={bStyles.rowLeft}>
            {row.icon}
            <Text style={[bStyles.label, !row.active && bStyles.labelInactive]}>{row.label}</Text>
          </View>
          <Text style={[bStyles.points, !row.active && bStyles.pointsInactive]}>{row.points}</Text>
        </View>
      ))}
    </Card>
  );
}

const bStyles = StyleSheet.create({
  title: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
  },
  labelInactive: {
    color: Colors.textLight,
  },
  points: {
    fontFamily: Fonts.display,
    fontSize: 12,
    color: Colors.greenDark,
  },
  pointsInactive: {
    color: Colors.textLight,
  },
});

// ─── Pet Message Card ──────────────────────────────────────────────────

function PetMessageCard({ messages }: { messages: string[] }) {
  const message = useMemo(() => {
    const idx = Math.floor(Math.random() * messages.length);
    return messages[idx];
  }, [messages]);

  return (
    <Card style={{ backgroundColor: '#FEF9EF' }}>
      <Text style={petMsgStyles.text}>{message}</Text>
    </Card>
  );
}

const petMsgStyles = StyleSheet.create({
  text: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primaryDark,
    lineHeight: 20,
    textAlign: 'center',
  },
});

// ─── Japan Current Location Card ───────────────────────────────────────

interface JapanLocationCardProps {
  name: string;
  fact: string;
}

function JapanLocationCard({ name, fact }: JapanLocationCardProps) {
  return (
    <Card variant="highlight">
      <View style={japanStyles.cardRow}>
        <MapJapanIcon width={32} height={32} color={Colors.primary} />
        <View style={japanStyles.cardText}>
          <Text style={japanStyles.prefName}>{name}</Text>
          <Text style={japanStyles.prefFact}>{fact}</Text>
        </View>
      </View>
    </Card>
  );
}

const japanStyles = StyleSheet.create({
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  prefName: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.primaryDark,
  },
  prefFact: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.text,
    lineHeight: 18,
  },
});

// ─── Japan Route Indicator ─────────────────────────────────────────────────────

interface JapanRouteProps {
  currentPrefectureId: number;
  totalPoints: number;
}

function JapanRouteIndicator({ currentPrefectureId, totalPoints }: JapanRouteProps) {
  // Show 5 prefectures around current position
  const currentIdx = PREFECTURES.findIndex((p) => p.id === currentPrefectureId);
  const startIdx = Math.max(0, currentIdx - 2);
  const endIdx = Math.min(PREFECTURES.length, startIdx + 5);
  const visiblePrefectures = PREFECTURES.slice(startIdx, endIdx);

  return (
    <View style={routeStyles.container}>
      <View style={routeStyles.row}>
        {visiblePrefectures.map((pref, i) => {
          const visited = totalPoints >= pref.pointsToReach && pref.id < currentPrefectureId;
          const isCurrent = pref.id === currentPrefectureId;
          const future = !visited && !isCurrent;
          return (
            <View key={pref.id} style={routeStyles.prefWrap}>
              {i > 0 && (
                <View
                  style={[
                    routeStyles.line,
                    { backgroundColor: visited ? Colors.greenLight : Colors.border },
                    future && routeStyles.lineDashed,
                  ]}
                />
              )}
              <View
                style={[
                  routeStyles.dot,
                  visited && routeStyles.dotVisited,
                  isCurrent && routeStyles.dotCurrent,
                  future && routeStyles.dotFuture,
                ]}
              >
                <Text style={[
                  routeStyles.dotText,
                  (visited || isCurrent) && routeStyles.dotTextActive,
                ]}>
                  {pref.name.charAt(0)}
                </Text>
              </View>
              <Text style={routeStyles.prefLabel}>{pref.name}</Text>
            </View>
          );
        })}
      </View>
      <View style={routeStyles.progressRow}>
        <ProgressBar
          progress={PREFECTURES.findIndex((p) => p.id === currentPrefectureId) / 47}
          color={Colors.green}
          height={6}
        />
        <Text style={routeStyles.progressText}>
          {PREFECTURES.findIndex((p) => p.id === currentPrefectureId)}/47
        </Text>
      </View>
    </View>
  );
}

const routeStyles = StyleSheet.create({
  container: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    width: 12,
    height: 2,
    borderRadius: 1,
  },
  lineDashed: {
    borderStyle: 'dashed',
  },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.border,
  },
  dotVisited: {
    backgroundColor: Colors.greenLight,
    borderWidth: 1.5,
    borderColor: Colors.green,
  },
  dotCurrent: {
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.primaryDark,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  dotFuture: {
    borderWidth: 1,
    borderColor: Colors.textLight,
    borderStyle: 'dashed' as const,
    backgroundColor: 'transparent',
  },
  dotText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.textLight,
  },
  dotTextActive: {
    color: Colors.textWhite,
  },
  prefLabel: {
    position: 'absolute',
    bottom: -16,
    fontFamily: Fonts.bodyLight,
    fontSize: 8,
    color: Colors.textLight,
    textAlign: 'center',
    width: 36,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  progressText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.textLight,
  },
});

// ─── Tab1: Growth View ─────────────────────────────────────────────────

function GrowthView() {
  const theme = useGardenStore((s) => s.theme);
  const currentStage = useGardenStore((s) => s.currentStage);
  const totalPoints = useGardenStore((s) => s.totalPoints);
  const currentItemId = useGardenStore((s) => s.currentItemId);
  const getProgressToNextStage = useGardenStore((s) => s.getProgressToNextStage);
  const getPointsToNextStage = useGardenStore((s) => s.getPointsToNextStage);
  const getCurrentPlant = useGardenStore((s) => s.getCurrentPlant);
  const getCurrentPet = useGardenStore((s) => s.getCurrentPet);
  const getCurrentPrefecture = useGardenStore((s) => s.getCurrentPrefecture);

  const progress = getProgressToNextStage();
  const pointsToNext = getPointsToNextStage();

  if (theme === 'plant') {
    const plant = getCurrentPlant();
    return (
      <ScrollView
        contentContainerStyle={gStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Central Visual */}
        <Animated.View entering={FadeInDown.duration(400)} style={gStyles.visualCenter}>
          <View style={gStyles.plantCircle}>
            <GrowthAnimation stage={currentStage}>
              <PlantVisual stage={currentStage} size={120} plantId={currentItemId} />
            </GrowthAnimation>
          </View>
          <Text style={gStyles.plantName}>{plant?.name ?? ''}</Text>
        </Animated.View>

        {/* Stage Indicator */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <StageIndicator
            currentStage={currentStage}
            stageCount={plant?.stageCount ?? 6}
            stageNames={plant?.stageNames ?? []}
          />
        </Animated.View>

        {/* Points Card */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <PointsInfoCard
            pointsToNext={pointsToNext}
            totalPoints={totalPoints}
            progress={progress}
          />
        </Animated.View>

        {/* Today's Breakdown */}
        <Animated.View entering={FadeInDown.duration(400).delay(300)}>
          <TodayBreakdownCard />
        </Animated.View>

        {/* Annotation */}
        <Animated.View entering={FadeInDown.duration(400).delay(400)}>
          <Annotation message="植物は枯れません。お休みしても、次にやった時にまた育ちます。" />
        </Animated.View>
      </ScrollView>
    );
  }

  if (theme === 'pet') {
    const pet = getCurrentPet();
    return (
      <ScrollView
        contentContainerStyle={gStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Central Visual */}
        <Animated.View entering={FadeInDown.duration(400)} style={gStyles.visualCenter}>
          <View style={gStyles.petCircle}>
            <GrowthAnimation stage={currentStage}>
              <PetVisual stage={currentStage} size={120} petId={currentItemId} />
            </GrowthAnimation>
          </View>
          <Text style={gStyles.petName}>{pet?.name ?? ''}</Text>
          <Text style={gStyles.petStageName}>
            {pet?.stageNames[currentStage] ?? ''}
          </Text>
        </Animated.View>

        {/* Pet Message */}
        {pet && (
          <Animated.View entering={FadeInDown.duration(400).delay(100)}>
            <PetMessageCard messages={pet.messages} />
          </Animated.View>
        )}

        {/* Stage Indicator */}
        <Animated.View entering={FadeInDown.duration(400).delay(150)}>
          <StageIndicator
            currentStage={currentStage}
            stageCount={pet?.stageCount ?? 4}
            stageNames={pet?.stageNames ?? []}
          />
        </Animated.View>

        {/* Points Card */}
        <Animated.View entering={FadeInDown.duration(400).delay(250)}>
          <PointsInfoCard
            pointsToNext={pointsToNext}
            totalPoints={totalPoints}
            progress={progress}
          />
        </Animated.View>

        {/* Today's Breakdown */}
        <Animated.View entering={FadeInDown.duration(400).delay(350)}>
          <TodayBreakdownCard />
        </Animated.View>

        {/* Annotation */}
        <Animated.View entering={FadeInDown.duration(400).delay(450)}>
          <Annotation message="ペットはいつでもあなたを待っています。お休みしても、寂しがったりしません。" />
        </Animated.View>
      </ScrollView>
    );
  }

  // japan_trip
  const pref = getCurrentPrefecture();
  const prefId = pref ? pref.id : 1;
  return (
    <ScrollView
      contentContainerStyle={gStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Central Map */}
      <Animated.View entering={FadeInDown.duration(400)} style={gStyles.visualCenter}>
        <View style={gStyles.japanCircle}>
          <MapJapanIcon width={80} height={80} color={Colors.primary} />
        </View>
      </Animated.View>

      {/* Route */}
      <Animated.View entering={FadeInDown.duration(400).delay(100)}>
        <JapanRouteIndicator currentPrefectureId={prefId} totalPoints={totalPoints} />
      </Animated.View>

      {/* Current Location Card */}
      {pref && (
        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <JapanLocationCard name={pref.name} fact={pref.fact} />
        </Animated.View>
      )}

      {/* Points Card */}
      <Animated.View entering={FadeInDown.duration(400).delay(300)}>
        <PointsInfoCard
          pointsToNext={pointsToNext}
          totalPoints={totalPoints}
          progress={progress}
        />
      </Animated.View>

      {/* Today's Breakdown */}
      <Animated.View entering={FadeInDown.duration(400).delay(400)}>
        <TodayBreakdownCard />
      </Animated.View>

      {/* Annotation */}
      <Animated.View entering={FadeInDown.duration(400).delay(500)}>
        <Annotation message="旅の途中で休んでも、景色は変わりません。また歩き出した時、次の場所が待っています。" />
      </Animated.View>
    </ScrollView>
  );
}

const gStyles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  visualCenter: {
    alignItems: 'center',
    gap: 8,
  },
  plantCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.green,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  plantName: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Colors.greenDark,
    marginTop: 4,
  },
  petCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.sunLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.sun,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  petName: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Colors.primaryDark,
    marginTop: 4,
  },
  petStageName: {
    fontFamily: Fonts.bodyLight,
    fontSize: 11,
    color: Colors.textLight,
  },
  japanCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.skyLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.sky,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
});

// ─── Tab2: Collection View ─────────────────────────────────────────────

function CollectionView() {
  const theme = useGardenStore((s) => s.theme);
  const collection = useGardenStore((s) => s.collection);

  if (theme === 'plant') {
    if (collection.length === 0) {
      return (
        <View style={cStyles.emptyContainer}>
          <Text style={cStyles.emptyText}>
            まだコレクションはありません
          </Text>
          <Text style={cStyles.emptySubText}>
            植物を育て上げるとコレクションに追加されます
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        contentContainerStyle={cStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={cStyles.grid}>
          {collection.map((plantId, i) => {
            const plant = PLANTS.find((p) => p.id === plantId);
            if (!plant) return null;
            return (
              <Animated.View
                key={plantId}
                entering={FadeInDown.duration(300).delay(i * 80)}
                style={cStyles.gridItem}
              >
                <View style={cStyles.gridItemVisual}>
                  <PlantVisual stage={5} size={60} plantId={plantId} />
                </View>
                <Text style={cStyles.gridItemName}>{plant.name}</Text>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  if (theme === 'pet') {
    if (collection.length === 0) {
      return (
        <View style={cStyles.emptyContainer}>
          <Text style={cStyles.emptyText}>
            まだコレクションはありません
          </Text>
          <Text style={cStyles.emptySubText}>
            ペットを育て上げるとコレクションに追加されます
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        contentContainerStyle={cStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={cStyles.grid}>
          {collection.map((petId, i) => {
            const pet = PETS.find((p) => p.id === petId);
            if (!pet) return null;
            return (
              <Animated.View
                key={petId}
                entering={FadeInDown.duration(300).delay(i * 80)}
                style={cStyles.gridItem}
              >
                <View style={cStyles.gridItemVisual}>
                  <PetVisual stage={3} size={60} petId={petId} />
                </View>
                <Text style={cStyles.gridItemName}>{pet.name}</Text>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  // japan_trip
  const visitedCount = collection.length;
  const visitedPrefIds = collection.map((id) => parseInt(id, 10));

  return (
    <ScrollView
      contentContainerStyle={cStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={cStyles.japanSummary}>
        訪問済み: {visitedCount}/47 都道府県
      </Text>
      {PREFECTURES.map((pref, i) => {
        const visited = visitedPrefIds.includes(pref.id);
        return (
          <View
            key={pref.id}
            style={[cStyles.japanRow, visited && cStyles.japanRowVisited]}
          >
            <View
              style={[
                cStyles.japanDot,
                visited ? cStyles.japanDotVisited : cStyles.japanDotEmpty,
              ]}
            >
              <Text style={cStyles.japanDotText}>
                {pref.name.charAt(0)}
              </Text>
            </View>
            <View style={cStyles.japanInfo}>
              <Text style={[cStyles.japanName, !visited && cStyles.japanNameInactive]}>
                {pref.name}
              </Text>
              {visited && (
                <Text style={cStyles.japanFact}>{pref.fact}</Text>
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const cStyles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 8,
  },
  emptyText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 14,
    color: Colors.textLight,
  },
  emptySubText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 18,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '30%',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  gridItemVisual: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gridItemName: {
    fontFamily: Fonts.displayMedium,
    fontSize: 10,
    color: Colors.text,
    textAlign: 'center',
  },
  japanSummary: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Colors.primaryDark,
    textAlign: 'center',
    marginBottom: 4,
  },
  japanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: Colors.card,
  },
  japanRowVisited: {
    backgroundColor: Colors.greenLight,
    borderWidth: 1,
    borderColor: Colors.green,
  },
  japanDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  japanDotVisited: {
    backgroundColor: Colors.green,
  },
  japanDotEmpty: {
    backgroundColor: Colors.border,
  },
  japanDotText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.textWhite,
  },
  japanInfo: {
    flex: 1,
    gap: 2,
  },
  japanName: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
  },
  japanNameInactive: {
    color: Colors.textLight,
  },
  japanFact: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.greenDark,
    lineHeight: 16,
  },
});

// ─── Tab3: Badge View ──────────────────────────────────────────────────

function BadgeView() {
  const earnedBadges = useGardenStore((s) => s.badges);

  return (
    <ScrollView
      contentContainerStyle={bdgStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {BADGES.map((badge, i) => {
        const earned = earnedBadges.includes(badge.id);
        return (
          <Animated.View
            key={badge.id}
            entering={FadeInDown.duration(300).delay(i * 80)}
            style={bdgStyles.badgeRow}
          >
            <BadgeDisplay badge={badge} earned={earned} size="large" />
            {!earned && (
              <View style={bdgStyles.lockOverlay}>
                <LockIcon width={16} height={16} color={Colors.textLight} />
                <Text style={bdgStyles.conditionText}>{badge.description}</Text>
              </View>
            )}
            {earned && badge.specialMessage && (
              <Text style={bdgStyles.specialMsg}>{badge.specialMessage}</Text>
            )}
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const bdgStyles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  badgeRow: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  lockOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  conditionText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },
  specialMsg: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.lavender,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 16,
  },
});

// ─── Main Screen ───────────────────────────────────────────────────────

function getHeaderTitle(theme: 'plant' | 'pet' | 'japan_trip'): string {
  switch (theme) {
    case 'plant':
      return 'マイガーデン';
    case 'pet':
      return 'マイペット';
    case 'japan_trip':
      return '日本一周';
    default:
      return 'マイガーデン';
  }
}

export default function GardenScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const theme = useGardenStore((s) => s.theme);
  const [activeSegment, setActiveSegment] = useState<SegmentKey>('成長');

  const handleSegmentChange = useCallback((seg: SegmentKey) => {
    setActiveSegment(seg);
  }, []);

  const renderContent = () => {
    switch (activeSegment) {
      case '成長':
        return <GrowthView />;
      case 'コレクション':
        return <CollectionView />;
      case 'バッジ':
        return <BadgeView />;
      default:
        return <GrowthView />;
    }
  };

  return (
    <View style={[mStyles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title={getHeaderTitle(theme)}
        rightAction={
          theme === 'plant' ? (
            <TouchableOpacity
              onPress={() => router.push('/dev/plant-preview')}
              style={mStyles.previewButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={mStyles.previewButtonText}>一覧</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />
      <SegmentControl selected={activeSegment} onSelect={handleSegmentChange} />
      <View style={mStyles.content}>{renderContent()}</View>
    </View>
  );
}

const mStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
  previewButton: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  previewButtonText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 13,
    color: Colors.primaryDark,
  },
});
