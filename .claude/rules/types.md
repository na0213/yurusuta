---
paths:
  - "types/**/*.ts"
  - "constants/**/*.ts"
---

# 型定義 & 定数ルール

## 型の命名規則
- インターフェース: PascalCase、`I` プレフィックスなし（例: `User`, `MandalaCategory`）
- 列挙型: const enum は使わない。string union type または plain object + as const を使用
- 型ファイルは types/index.ts に集約。re-export で整理

## カテゴリプリセット
- 8カテゴリ: work, health, learn, relationship, hobby, money, mind, life
- 各プリセットは { id, name, iconName, color, description } を持つ
- iconName は components/icons/ のコンポーネント名と一致させる

## 植物/ペット/都道府県データ
- constants/ 配下に静的データとして定義
- 植物: 6段階（0-5）、pointsPerStage で成長速度を制御
- ペット: 4段階（0-3）、メッセージ配列を含む
- 都道府県: 47件、pointsToReach で累積ポイント閾値を定義
