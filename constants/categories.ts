import { Colors } from '@/constants/colors';
import { CategoryPreset } from '@/types';

export const CATEGORY_PRESETS: CategoryPreset[] = [
  { id: 'work', name: '仕事', iconName: 'BriefcaseIcon', color: Colors.categoryWork, description: 'キャリア・副業・スキル' },
  { id: 'health', name: '健康', iconName: 'RunnerIcon', color: Colors.categoryHealth, description: '運動・食事・睡眠' },
  { id: 'learn', name: '学び', iconName: 'BookIcon', color: Colors.categoryLearn, description: '読書・資格・語学' },
  { id: 'relationship', name: '人間関係', iconName: 'HeartIcon', color: Colors.categoryRelationship, description: '家族・友人・恋愛' },
  { id: 'hobby', name: '趣味', iconName: 'PaletteIcon', color: Colors.categoryHobby, description: '創作・旅行・推し活' },
  { id: 'money', name: 'お金', iconName: 'CoinIcon', color: Colors.categoryMoney, description: '貯金・投資・節約' },
  { id: 'mind', name: '心', iconName: 'LotusIcon', color: Colors.categoryMind, description: '瞑想・内省・リラックス' },
  { id: 'life', name: '暮らし', iconName: 'HouseIcon', color: Colors.categoryLife, description: '家事・整理・料理' },
];
