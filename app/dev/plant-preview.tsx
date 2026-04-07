import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { FlowerIcon, SproutIcon } from '@/components/icons';
import { PlantDioramaPreview } from '@/components/garden/PlantDioramaPreview';
import { Card } from '@/components/ui';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { PLANTS } from '@/constants/plants';

const STAGE_GRADIENTS = [
  [Colors.primaryLight, Colors.primary],
  [Colors.greenLight, Colors.green],
  [Colors.skyLight, Colors.primary],
  [Colors.lavenderLight, Colors.lavender],
  [Colors.roseLight, Colors.rose],
  [Colors.sunLight, Colors.sun],
] as const;

export default function PlantPreviewScreen() {
  const router = useRouter();
  const [selectedPlantId, setSelectedPlantId] = useState(PLANTS[0]?.id ?? 'tulip');

  const selectedPlant = useMemo(
    () => PLANTS.find((plant) => plant.id === selectedPlantId) ?? PLANTS[0],
    [selectedPlantId]
  );

  if (!selectedPlant) {
    return null;
  }

  return (
    <View style={styles.container}>
      <AppHeader
        title="植物プレビュー"
        showBack
        onBack={() => router.back()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[Colors.gardenSkyTop, Colors.roseLight]}
          start={{ x: 0.08, y: 0 }}
          end={{ x: 0.92, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroGlowMint} />
          <View style={styles.heroGlowWarm} />
          <View style={styles.heroHeader}>
            <View style={styles.heroBadge}>
              <FlowerIcon width={18} height={18} color={Colors.primaryDark} />
              <Text style={styles.heroBadgeText}>ジオラマ確認用</Text>
            </View>
            <Text style={styles.heroTitle}>{selectedPlant.name}</Text>
            <Text style={styles.heroDescription}>
              種から実までの6段階を一覧で見比べられるテスト画面です。
              背景、台座、光の重なりも合わせて確認できます。
            </Text>
          </View>

          <View style={styles.heroDiorama}>
            <LinearGradient
              colors={[Colors.gardenPedestalTop, Colors.gardenPedestalBottom]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.heroPedestal}
            >
              <PlantDioramaPreview stage={selectedPlant.stageCount - 1} size={196} />
            </LinearGradient>
            <View style={styles.heroGroundShadow} />
          </View>
        </LinearGradient>

        <Card variant="highlight" style={styles.selectorCard}>
          <View style={styles.selectorHeader}>
            <SproutIcon width={18} height={18} color={Colors.primaryDark} />
            <Text style={styles.selectorTitle}>植物を切り替えて見比べる</Text>
          </View>
          <View style={styles.selectorRow}>
            {PLANTS.map((plant) => {
              const isActive = plant.id === selectedPlant.id;
              return (
                <TouchableOpacity
                  key={plant.id}
                  style={[styles.selectorChip, isActive && styles.selectorChipActive]}
                  onPress={() => setSelectedPlantId(plant.id)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.selectorChipText, isActive && styles.selectorChipTextActive]}>
                    {plant.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>成長過程一覧</Text>
          <Text style={styles.sectionCaption}>
            いまの見え方を確認しながら、次にどこをリッチにするか決められます。
          </Text>
        </View>

        <View style={styles.stageList}>
          {selectedPlant.stageNames.map((stageName, index) => (
            <LinearGradient
              key={`${selectedPlant.id}-${stageName}`}
              colors={STAGE_GRADIENTS[index]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={styles.stageOuter}
            >
              <View style={styles.stageCard}>
                <View style={styles.stageMetaRow}>
                  <View>
                    <Text style={styles.stageEyebrow}>Stage {index + 1}</Text>
                    <Text style={styles.stageTitle}>{stageName}</Text>
                  </View>
                  <View style={styles.stagePointPill}>
                    <Text style={styles.stagePointText}>
                      {selectedPlant.pointsPerStage * index}pt
                    </Text>
                  </View>
                </View>

                <View style={styles.stageScene}>
                  <PlantDioramaPreview stage={index} size={220} />
                </View>

                <Text style={styles.stageDescription}>
                  {getStageDescription(selectedPlant.name, stageName, index)}
                </Text>
              </View>
            </LinearGradient>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function getStageDescription(plantName: string, stageName: string, stage: number): string {
  const descriptions = [
    `${plantName}の始まり。まだ静かですが、土の中に気配があります。`,
    `${stageName}が見えてきて、やさしく動き始めた印象です。`,
    `葉の広がりが出てきて、成長の途中がひと目でわかります。`,
    `つぼみが主役になる段階。期待感を出しやすい見せ場です。`,
    `花が開いて、いちばん達成感が出やすいタイミングです。`,
    `最後は実まで見せて、積み重ねが形になった感じを出せます。`,
  ] as const;

  return descriptions[stage] ?? '';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },
  heroCard: {
    borderRadius: 28,
    padding: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 4,
  },
  heroGlowMint: {
    position: 'absolute',
    top: -24,
    left: -18,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.glowMintStrong,
  },
  heroGlowWarm: {
    position: 'absolute',
    right: -12,
    bottom: 22,
    width: 172,
    height: 172,
    borderRadius: 86,
    backgroundColor: Colors.glowWarmStrong,
  },
  heroHeader: {
    gap: 10,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.glassSurface,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  heroBadgeText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.primaryDark,
  },
  heroTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 26,
    color: Colors.text,
  },
  heroDescription: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textLight,
  },
  heroDiorama: {
    marginTop: 22,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 248,
  },
  heroPedestal: {
    width: '100%',
    minHeight: 232,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    shadowColor: Colors.shadowSoft,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 4,
    overflow: 'hidden',
  },
  heroGroundShadow: {
    position: 'absolute',
    bottom: 6,
    width: 188,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.shadowSoft,
  },
  selectorCard: {
    gap: 14,
  },
  selectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectorTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 15,
    color: Colors.text,
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectorChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  selectorChipActive: {
    backgroundColor: Colors.primaryLighter,
    borderColor: Colors.primary,
    shadowColor: Colors.glowMint,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  selectorChipText: {
    fontFamily: Fonts.display,
    fontSize: 13,
    color: Colors.textLight,
  },
  selectorChipTextActive: {
    color: Colors.primaryDark,
  },
  sectionHeader: {
    gap: 4,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 20,
    color: Colors.text,
  },
  sectionCaption: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textLight,
  },
  stageList: {
    gap: 14,
  },
  stageOuter: {
    borderRadius: 24,
    padding: 1.5,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 4,
  },
  stageCard: {
    borderRadius: 22,
    padding: 16,
    backgroundColor: Colors.card,
    gap: 14,
    overflow: 'hidden',
  },
  stageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stageEyebrow: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.textLight,
  },
  stageTitle: {
    marginTop: 2,
    fontFamily: Fonts.displayMedium,
    fontSize: 20,
    color: Colors.text,
  },
  stagePointPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.primaryLighter,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  stagePointText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.primaryDark,
  },
  stageScene: {
    height: 220,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: Colors.gardenSkyTop,
  },
  stageDescription: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 21,
    color: Colors.textLight,
  },
});
