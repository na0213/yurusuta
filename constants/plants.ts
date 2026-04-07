import { PlantType } from '@/types';

export const PLANTS: PlantType[] = [
  {
    id: 'tulip',
    name: 'チューリップ',
    stageCount: 6,
    pointsPerStage: 5,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'],
  },
  {
    id: 'sunflower',
    name: 'ひまわり',
    stageCount: 6,
    pointsPerStage: 5,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'],
  },
  {
    id: 'sakura',
    name: '桜',
    stageCount: 6,
    pointsPerStage: 6,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', 'さくらんぼ'],
  },
  {
    id: 'rose',
    name: 'バラ',
    stageCount: 6,
    pointsPerStage: 7,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'],
  },
  {
    id: 'hibiscus',
    name: 'ハイビスカス',
    stageCount: 6,
    pointsPerStage: 7,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'],
  },
  {
    id: 'clover',
    name: '四つ葉のクローバー',
    stageCount: 6,
    pointsPerStage: 8,
    stageNames: ['種', '芽', '双葉', '三つ葉', '四つ葉', '幸運の花'],
  },
];

export const DEFAULT_PLANT_ID = 'tulip';
