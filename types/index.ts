// DB row types (matching SQLite tables)
export interface User {
  id: string;
  nickname: string;
  age_range: '~19' | '20s' | '30s' | '40s' | '50s+';
  concerns: string; // JSON string
  created_at: string;
  onboarding_completed: 0 | 1;
}

export interface Mandala {
  id: string;
  center_text: string;
  created_at: string;
  updated_at: string;
}

export interface MandalaCategory {
  id: string;
  mandala_id: string;
  preset_id: 'work' | 'health' | 'learn' | 'relationship' | 'hobby' | 'money' | 'mind' | 'life';
  custom_name: string | null;
  sort_order: number;
  is_active: 0 | 1;
  goal_text: string | null;
  is_achieved: 0 | 1;
}

export interface MandalaAction {
  id: string;
  category_id: string;
  text: string;
  sort_order: number;
  total_completed: number;
  last_completed_at: string | null;
}

export interface DailyChallenge {
  id: string;
  action_id: string;
  date: string;
  status: 'pending' | 'completed' | 'skipped';
  completed_at: string | null;
  note: string | null;
}

export interface MentalWork {
  id: string;
  date: string;
  type: 'self_reset' | 'done_log' | 'tomorrow_prep';
  content: string; // JSON string
  points_awarded: number;
  created_at: string;
}

export interface DoneLog {
  id: string;
  date: string;
  items: string; // JSON string (array of strings, 1-3 items)
  mood: 1 | 2 | 3 | 4 | 5;
  created_at: string;
}

export interface GardenState {
  id: string;
  theme: 'plant' | 'pet' | 'japan_trip';
  total_points: number;
  current_stage: number;
  current_item_id: string;
  collection: string; // JSON string (array of completed item IDs)
  badges: string; // JSON string (array of badge IDs)
  self_reset_count: number;
  updated_at: string;
}

export interface AppSetting {
  key: string;
  value: string;
}

// Domain types (parsed from JSON fields)
export interface UserParsed {
  id: string;
  nickname: string;
  ageRange: '~19' | '20s' | '30s' | '40s' | '50s+';
  concerns: string[];
  createdAt: string;
  onboardingCompleted: boolean;
}

export interface GardenStateParsed {
  id: string;
  theme: 'plant' | 'pet' | 'japan_trip';
  totalPoints: number;
  currentStage: number;
  currentItemId: string;
  collection: string[];
  badges: string[];
  selfResetCount: number;
  updatedAt: string;
}

export interface DoneLogParsed {
  id: string;
  date: string;
  items: string[];
  mood: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export interface MentalWorkContent {
  negative?: string;
  positive?: string;
  tomorrowActionId?: string;
  items?: string[];
}

// Preset/config types
export interface CategoryPreset {
  id: 'work' | 'health' | 'learn' | 'relationship' | 'hobby' | 'money' | 'mind' | 'life';
  name: string;
  iconName: string;
  color: string;
  description: string;
}

export interface PlantType {
  id: string;
  name: string;
  stageCount: number;
  pointsPerStage: number;
  stageNames: string[];
}

export interface PetType {
  id: string;
  name: string;
  stageCount: number;
  pointsPerStage: number;
  stageNames: string[];
  messages: string[];
}

export interface Prefecture {
  id: number;
  name: string;
  fact: string;
  pointsToReach: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconName: string;
  color: string;
  specialMessage?: string;
}

// Stats types
export interface WeeklyStats {
  daysActive: number;
  totalPointsThisWeek: number;
  categoryBreakdown: { categoryId: string; count: number }[];
  moodTrend: { day: string; mood: number | null }[];
  strengthKeywords: { word: string; count: number }[];
  gardenHighlight: string;
}

export interface MonthlyStats {
  totalActions: number;
  daysActive: number;
  totalDays: number;
  categoryBreakdown: { categoryId: string; count: number }[];
  calendarData: { date: string; isActive: boolean }[];
}

export interface ReviewDayDetail {
  date: string;
  challengeItems: string[];
  workItems: string[];
  doneLogItems: string[];
  mood: 1 | 2 | 3 | 4 | 5 | null;
}

export interface AddPointsResult {
  stageUp: boolean;
  newStage?: number;
  newBadges: Badge[];
}
