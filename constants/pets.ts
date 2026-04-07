import { PetType } from '@/types';

export const PETS: PetType[] = [
  {
    id: 'shiba',
    name: '柴犬',
    stageCount: 4,
    pointsPerStage: 8,
    stageNames: ['赤ちゃん', '子犬', 'おとな', '王様'],
    messages: [
      '今日もがんばったワン！明日もゆるくいこうワン',
      'ちょっと休んでも大丈夫だワン',
      '一緒にゆるくがんばるワン',
      'お散歩日和だワン',
      'ごはん食べた？ちゃんと休んでね',
    ],
  },
  {
    id: 'cat',
    name: '猫',
    stageCount: 4,
    pointsPerStage: 8,
    stageNames: ['子猫', '若猫', 'おとな猫', '大御所猫'],
    messages: [
      'にゃ。まあ、そんな日もあるよ',
      'ゆっくりでいいにゃ',
      'なんでもできるにゃけど、焦らなくていいにゃ',
      'お昼寝は大事にゃ',
      '今日も一緒にいるにゃ',
    ],
  },
  {
    id: 'rabbit',
    name: 'うさぎ',
    stageCount: 4,
    pointsPerStage: 8,
    stageNames: ['赤ちゃん', '子うさぎ', 'おとな', '長老'],
    messages: [
      'ぴょん！今日もよくがんばったね',
      'お休みも大事だよ',
      '一緒にゆっくり進もう',
      '葉っぱ食べてエネルギーチャージ！',
      '今日もそばにいるよ',
    ],
  },
];

export const DEFAULT_PET_ID = 'shiba';
