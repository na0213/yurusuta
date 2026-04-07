import { create } from 'zustand';
import { Badge, GardenState, PlantType, PetType, Prefecture, AddPointsResult } from '@/types';
import {
  getGardenState,
  insertGardenState,
  updateGardenState,
  getSelfResetCount,
  getChallengesByDateRange,
  getDoneLogsByDateRange,
  getMentalWorksByDateRange,
} from '@/db/queries';
import { PLANTS, DEFAULT_PLANT_ID } from '@/constants/plants';
import { PETS, DEFAULT_PET_ID } from '@/constants/pets';
import { PREFECTURES, DEFAULT_PREFECTURE_ID } from '@/constants/japan';
import { BADGES } from '@/constants/badges';
import { generateId, nowISOString, todayString } from '@/utils/uuid';
import { useMandalaStore } from './useMandalaStore';

interface GardenStoreState {
  gardenId: string;
  theme: 'plant' | 'pet' | 'japan_trip';
  totalPoints: number;
  currentStage: number;
  currentItemId: string;
  collection: string[];
  badges: string[];
  selfResetCount: number;
}

interface GardenStoreActions {
  loadGarden: () => void;
  setTheme: (theme: 'plant' | 'pet' | 'japan_trip') => void;
  addPoints: (amount: number, source: 'challenge' | 'mental_work' | 'done_log') => AddPointsResult;
  getProgressToNextStage: () => number;
  getPointsToNextStage: () => number;
  getCurrentPlant: () => PlantType | null;
  getCurrentPet: () => PetType | null;
  getCurrentPrefecture: () => Prefecture | null;
}

function getItemPointsPerStage(
  theme: 'plant' | 'pet' | 'japan_trip',
  itemId: string
): number {
  if (theme === 'plant') {
    return PLANTS.find((p) => p.id === itemId)?.pointsPerStage ?? 5;
  }
  if (theme === 'pet') {
    return PETS.find((p) => p.id === itemId)?.pointsPerStage ?? 8;
  }
  // japan_trip: each prefecture requires 3 pts
  return 3;
}

function getItemStageCount(
  theme: 'plant' | 'pet' | 'japan_trip',
  itemId: string
): number {
  if (theme === 'plant') {
    return PLANTS.find((p) => p.id === itemId)?.stageCount ?? 6;
  }
  if (theme === 'pet') {
    return PETS.find((p) => p.id === itemId)?.stageCount ?? 4;
  }
  // japan_trip: each prefecture is 1 stage
  return 1;
}

function getNextItemId(
  theme: 'plant' | 'pet' | 'japan_trip',
  currentItemId: string,
  collection: string[]
): string {
  if (theme === 'plant') {
    const notCollected = PLANTS.filter(
      (p) => !collection.includes(p.id) && p.id !== currentItemId
    );
    return notCollected[0]?.id ?? PLANTS[0].id;
  }
  if (theme === 'pet') {
    const notCollected = PETS.filter(
      (p) => !collection.includes(p.id) && p.id !== currentItemId
    );
    return notCollected[0]?.id ?? PETS[0].id;
  }
  // japan_trip: sequential by numeric id
  const current = PREFECTURES.find((p) => String(p.id) === currentItemId);
  if (!current) return String(DEFAULT_PREFECTURE_ID);
  const next = PREFECTURES.find((p) => p.id === current.id + 1);
  return next ? String(next.id) : String(DEFAULT_PREFECTURE_ID);
}

function getWeekStartDate(): string {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sunday
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));
  return monday.toISOString().split('T')[0];
}

interface CheckBadgesInput {
  earnedIds: string[];
  newTotal: number;
  newSelfResetCount: number;
  finalCollection: string[];
  theme: 'plant' | 'pet' | 'japan_trip';
}

/** Returns newly earned badges and updated ID list (spec: badge conditions live in garden store). */
function checkBadges(input: CheckBadgesInput): { earnedBadgeIds: string[]; newBadges: Badge[] } {
  const earnedBadgeIds = [...input.earnedIds];
  const newBadges: Badge[] = [];

  if (!earnedBadgeIds.includes('first_10') && input.newTotal >= 10) {
    const badge = BADGES.find((b) => b.id === 'first_10');
    if (badge) {
      earnedBadgeIds.push('first_10');
      newBadges.push(badge);
    }
  }

  if (!earnedBadgeIds.includes('kind_to_self') && input.newSelfResetCount >= 3) {
    const badge = BADGES.find((b) => b.id === 'kind_to_self');
    if (badge) {
      earnedBadgeIds.push('kind_to_self');
      newBadges.push(badge);
    }
  }

  if (
    !earnedBadgeIds.includes('first_bloom') &&
    input.finalCollection.length >= 1 &&
    input.theme === 'plant'
  ) {
    const badge = BADGES.find((b) => b.id === 'first_bloom');
    if (badge) {
      earnedBadgeIds.push('first_bloom');
      newBadges.push(badge);
    }
  }

  if (!earnedBadgeIds.includes('balanced')) {
    const mandalaState = useMandalaStore.getState();
    const activeCategories = mandalaState.getActiveCategories();
    const categoriesWithCompletions = activeCategories.filter((cat) => {
      const catActions = mandalaState.getActionsByCategory(cat.id);
      return catActions.some((a) => a.total_completed > 0);
    });
    if (categoriesWithCompletions.length >= 3) {
      const badge = BADGES.find((b) => b.id === 'balanced');
      if (badge) {
        earnedBadgeIds.push('balanced');
        newBadges.push(badge);
      }
    }
  }

  if (!earnedBadgeIds.includes('week_warrior')) {
    const weekStart = getWeekStartDate();
    const today = todayString();
    const weekChallenges = getChallengesByDateRange(weekStart, today);
    const weekDoneLogs = getDoneLogsByDateRange(weekStart, today);
    const weekMentalWorks = getMentalWorksByDateRange(weekStart, today);

    const activeDates = new Set<string>();
    weekChallenges
      .filter((c) => c.status === 'completed')
      .forEach((c) => activeDates.add(c.date));
    weekDoneLogs.forEach((l) => activeDates.add(l.date));
    weekMentalWorks.forEach((w) => activeDates.add(w.date));

    if (activeDates.size >= 5) {
      const badge = BADGES.find((b) => b.id === 'week_warrior');
      if (badge) {
        earnedBadgeIds.push('week_warrior');
        newBadges.push(badge);
      }
    }
  }

  return { earnedBadgeIds, newBadges };
}

export const useGardenStore = create<GardenStoreState & GardenStoreActions>((set, get) => ({
  gardenId: '',
  theme: 'plant',
  totalPoints: 0,
  currentStage: 0,
  currentItemId: DEFAULT_PLANT_ID,
  collection: [],
  badges: [],
  selfResetCount: 0,

  loadGarden: () => {
    let gardenRow = getGardenState();
    if (!gardenRow) {
      const now = nowISOString();
      gardenRow = {
        id: generateId(),
        theme: 'plant',
        total_points: 0,
        current_stage: 0,
        current_item_id: DEFAULT_PLANT_ID,
        collection: '[]',
        badges: '[]',
        self_reset_count: 0,
        updated_at: now,
      };
      insertGardenState(gardenRow);
    }

    set({
      gardenId: gardenRow.id,
      theme: gardenRow.theme,
      totalPoints: gardenRow.total_points,
      currentStage: gardenRow.current_stage,
      currentItemId: gardenRow.current_item_id,
      collection: JSON.parse(gardenRow.collection) as string[],
      badges: JSON.parse(gardenRow.badges) as string[],
      selfResetCount: gardenRow.self_reset_count,
    });
  },

  setTheme: (theme) => {
    const { gardenId } = get();
    const defaultItemId =
      theme === 'plant'
        ? DEFAULT_PLANT_ID
        : theme === 'pet'
        ? DEFAULT_PET_ID
        : String(DEFAULT_PREFECTURE_ID);
    const now = nowISOString();
    updateGardenState(gardenId, {
      theme,
      current_item_id: defaultItemId,
      current_stage: 0,
      updated_at: now,
    });
    set({ theme, currentItemId: defaultItemId, currentStage: 0 });
  },

  addPoints: (amount, source) => {
    const state = get();
    const newTotal = state.totalPoints + amount;

    const pointsPerStage = getItemPointsPerStage(state.theme, state.currentItemId);
    const stageCount = getItemStageCount(state.theme, state.currentItemId);

    // Calculate total points consumed by fully completed items in collection
    const pointsUsedForCollection = state.collection.reduce((acc, itemId) => {
      const pps = getItemPointsPerStage(state.theme, itemId);
      const sc = getItemStageCount(state.theme, itemId);
      return acc + pps * sc;
    }, 0);

    const pointsInCurrentCycle = newTotal - pointsUsedForCollection;
    const newStageRaw = Math.floor(pointsInCurrentCycle / pointsPerStage);

    let stageUp = false;
    let finalStage = state.currentStage;
    let finalItemId = state.currentItemId;
    let finalCollection = [...state.collection];

    if (newStageRaw >= stageCount) {
      // Cycle complete: add current item to collection, move to next item
      stageUp = true;
      finalCollection = [...state.collection, state.currentItemId];
      finalItemId = getNextItemId(state.theme, state.currentItemId, finalCollection);
      finalStage = 0;
    } else if (newStageRaw > state.currentStage) {
      stageUp = true;
      finalStage = newStageRaw;
    }

    // Update self_reset_count from DB when source is mental_work
    let newSelfResetCount = state.selfResetCount;
    if (source === 'mental_work') {
      newSelfResetCount = getSelfResetCount();
    }

    const { earnedBadgeIds, newBadges } = checkBadges({
      earnedIds: state.badges,
      newTotal,
      newSelfResetCount,
      finalCollection,
      theme: state.theme,
    });

    // Persist to DB
    const now = nowISOString();
    const fields: Partial<Omit<GardenState, 'id'>> = {
      total_points: newTotal,
      current_stage: finalStage,
      current_item_id: finalItemId,
      collection: JSON.stringify(finalCollection),
      badges: JSON.stringify(earnedBadgeIds),
      self_reset_count: newSelfResetCount,
      updated_at: now,
    };
    updateGardenState(state.gardenId, fields);

    set({
      totalPoints: newTotal,
      currentStage: finalStage,
      currentItemId: finalItemId,
      collection: finalCollection,
      badges: earnedBadgeIds,
      selfResetCount: newSelfResetCount,
    });

    return {
      stageUp,
      newStage: stageUp ? finalStage : undefined,
      newBadges,
    };
  },

  getProgressToNextStage: () => {
    const { theme, currentItemId, totalPoints, collection } = get();
    const pointsPerStage = getItemPointsPerStage(theme, currentItemId);
    const pointsUsedForCollection = collection.reduce((acc, itemId) => {
      const pps = getItemPointsPerStage(theme, itemId);
      const sc = getItemStageCount(theme, itemId);
      return acc + pps * sc;
    }, 0);
    const pointsInCurrentCycle = totalPoints - pointsUsedForCollection;
    const pointsInCurrentStage = pointsInCurrentCycle % pointsPerStage;
    return Math.min(pointsInCurrentStage / pointsPerStage, 1.0);
  },

  getPointsToNextStage: () => {
    const { theme, currentItemId, totalPoints, collection } = get();
    const pointsPerStage = getItemPointsPerStage(theme, currentItemId);
    const pointsUsedForCollection = collection.reduce((acc, itemId) => {
      const pps = getItemPointsPerStage(theme, itemId);
      const sc = getItemStageCount(theme, itemId);
      return acc + pps * sc;
    }, 0);
    const pointsInCurrentCycle = totalPoints - pointsUsedForCollection;
    const pointsInCurrentStage = pointsInCurrentCycle % pointsPerStage;
    return Math.ceil(pointsPerStage - pointsInCurrentStage);
  },

  getCurrentPlant: () => {
    const { theme, currentItemId } = get();
    if (theme !== 'plant') return null;
    return PLANTS.find((p) => p.id === currentItemId) ?? null;
  },

  getCurrentPet: () => {
    const { theme, currentItemId } = get();
    if (theme !== 'pet') return null;
    return PETS.find((p) => p.id === currentItemId) ?? null;
  },

  getCurrentPrefecture: () => {
    const { theme, currentItemId } = get();
    if (theme !== 'japan_trip') return null;
    return PREFECTURES.find((p) => String(p.id) === currentItemId) ?? null;
  },
}));
