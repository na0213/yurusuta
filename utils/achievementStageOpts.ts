import { PLANTS } from '@/constants/plants';
import { PETS } from '@/constants/pets';
import { PREFECTURES } from '@/constants/japan';
import { useGardenStore } from '@/store/useGardenStore';

/** Snapshot of garden state before/after addPoints for achievement UI */
export interface GardenAchievementSnapshot {
  theme: 'plant' | 'pet' | 'japan_trip';
  currentStage: number;
  currentItemId: string;
}

export interface AchievementStageOpts {
  itemName: string;
  prevStage: number;
  theme: 'plant' | 'pet' | 'japan_trip';
  stageName: string;
  pointsToNext: number;
  nextStageName: string;
  prevItemName?: string;
}

/**
 * Builds labels/stages for AchievementModal stage_up after a successful addPoints.
 * Call with state immediately before and after addPoints (or completeChallenge / addDoneLog / addMentalWork).
 */
export function getAchievementStageOpts(
  before: GardenAchievementSnapshot,
  after: GardenAchievementSnapshot
): AchievementStageOpts {
  const pointsToNext = useGardenStore.getState().getPointsToNextStage();
  const theme = after.theme;

  if (theme === 'plant') {
    const plantAfter = PLANTS.find((p) => p.id === after.currentItemId);
    const stageName = plantAfter?.stageNames[after.currentStage] ?? '';
    const nextStageName = plantAfter?.stageNames[after.currentStage + 1] ?? '';
    const itemName = plantAfter?.name ?? '';

    if (before.currentItemId !== after.currentItemId) {
      const plantBefore = PLANTS.find((p) => p.id === before.currentItemId);
      const sc = plantBefore?.stageCount ?? 6;
      return {
        theme,
        itemName,
        prevStage: Math.max(0, sc - 1),
        stageName,
        pointsToNext,
        nextStageName,
      };
    }

    return {
      theme,
      itemName,
      prevStage: before.currentStage,
      stageName,
      pointsToNext,
      nextStageName,
    };
  }

  if (theme === 'pet') {
    const petAfter = PETS.find((p) => p.id === after.currentItemId);
    const stageName = petAfter?.stageNames[after.currentStage] ?? '';
    const nextStageName = petAfter?.stageNames[after.currentStage + 1] ?? '';
    const itemName = petAfter?.name ?? '';

    if (before.currentItemId !== after.currentItemId) {
      const petBefore = PETS.find((p) => p.id === before.currentItemId);
      const sc = petBefore?.stageCount ?? 4;
      return {
        theme,
        itemName,
        prevStage: Math.max(0, sc - 1),
        stageName,
        pointsToNext,
        nextStageName,
      };
    }

    return {
      theme,
      itemName,
      prevStage: before.currentStage,
      stageName,
      pointsToNext,
      nextStageName,
    };
  }

  // japan_trip
  const prefAfter = PREFECTURES.find((p) => String(p.id) === after.currentItemId);
  const prefBefore = PREFECTURES.find((p) => String(p.id) === before.currentItemId);
  const nextPref = PREFECTURES.find((p) => p.id === (prefAfter?.id ?? 0) + 1);
  const itemName = prefAfter?.name ?? '';
  const nextStageName = nextPref?.name ?? '';

  return {
    theme,
    itemName,
    prevStage: 0,
    stageName: '到着',
    pointsToNext,
    nextStageName,
    prevItemName: prefBefore?.name,
  };
}
