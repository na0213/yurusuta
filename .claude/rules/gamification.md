---
paths:
  - "components/garden/**/*.tsx"
  - "components/garden/**/*.ts"
  - "constants/plants.ts"
  - "constants/pets.ts"
  - "constants/japan.ts"
  - "constants/badges.ts"
---

# ゲーミフィケーション設計ルール

## 絶対原則
- やった分だけ進む。やらなくてもペナルティなし
- 植物は枯れない。ペットは悲しまない。旅は戻らない
- 途切れても進捗は消えない（累積型）
- メンタルワーク実施にもチャレンジと同等ポイント（1.0pt）を付与

## 植物の成長表現
- 各段階の植物は react-native-svg で SVG パスとして描画（MVP段階）
- 将来的に PNG 画像アセットに差し替え可能な設計にする
- PlantVisual コンポーネント: stage (0-5) を受け取り、対応する SVG を描画
- SVG は viewBox="0 0 200 200"、stroke + fill、Colors.green 系グラデーション
- 鉢は下部に台形（Colors.primaryDark）

## 成長アニメーション（React Native Reanimated 3）
- 通常チャレンジ達成時: withSpring で scale 1.0→1.05→1.0（200ms、軽いバウンス）
- ステージアップ時:
  1. 現画像を withTiming で opacity 0（300ms）
  2. 新画像を withTiming で opacity 1（500ms）
  3. withSpring で scale 0.9→1.05→1.0
  4. 光エフェクト: 半透明円（Colors.sunLight）を scale 0→2 + opacity 0.4→0（600ms）

## バッジの優先順位
- 「自分にやさしくできた」バッジ（自分責めリセット3回）を最も重要なバッジとして扱う
- 獲得時の specialMessage: 「できなかった日にこそ自分を労わる——それが本当の強さです。」
