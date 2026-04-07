import { Badge } from '@/types';
import { Colors } from '@/constants/colors';

export const BADGES: Badge[] = [
  {
    id: 'first_10',
    name: '最初の10歩',
    description: '累計10ポイント達成',
    iconName: 'SproutIcon',
    color: Colors.green,
  },
  {
    id: 'kind_to_self',
    name: '自分にやさしくできた',
    description: '自分責めリセットを3回実施',
    iconName: 'ShieldHeartIcon',
    color: Colors.lavender,
    specialMessage: 'できなかった日にこそ自分を労わる——それが本当の強さです。',
  },
  {
    id: 'balanced',
    name: 'バランスの取れた一歩',
    description: '3カテゴリ全てでアクション達成',
    iconName: 'StarIcon',
    color: Colors.sun,
  },
  {
    id: 'first_bloom',
    name: '最初の開花',
    description: '植物を1サイクル育て上げた',
    iconName: 'FlowerIcon',
    color: Colors.rose,
  },
  {
    id: 'week_warrior',
    name: '今週のヒーロー',
    description: '1週間で5日以上アクション',
    iconName: 'BadgeIcon',
    color: Colors.primary,
  },
];
