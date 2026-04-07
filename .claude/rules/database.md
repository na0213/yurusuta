---
paths:
  - "db/**/*.ts"
  - "store/**/*.ts"
---

# データベース & ストア設計ルール

## SQLite (expo-sqlite)
- テーブル名はスネークケース: `daily_challenges`, `mandala_actions`
- PRIMARY KEY は TEXT 型の UUID（`crypto.randomUUID()` で生成）
- 日付は TEXT 型 ISO8601 形式（YYYY-MM-DD or full ISO）
- JSON データは TEXT 型で `JSON.stringify()` / `JSON.parse()` で変換
- マイグレーションは db/schema.ts の `initDatabase()` で CREATE TABLE IF NOT EXISTS
- クエリ関数は db/queries.ts に集約。ストアからのみ呼び出す

## Zustand ストア
- persist ミドルウェアは使わない。SQLite が唯一の真のデータソース
- 各ストアに `load{StoreName}()` 関数を実装し、app/_layout.tsx の起動時に呼ぶ
- 書き込み操作は「SQLite に書く → state を更新」の順序を守る
- ストア間の連携（例: チャレンジ達成→ポイント加算）は呼び出し元のストアから明示的に呼ぶ

## ポイントシステム
- チャレンジ達成: +1.0 pt
- メンタルワーク実施（種類問わず）: +1.0 pt
- できたこと記録: +0.5 pt
- メンタルワークのポイントはチャレンジと同等。「できなかった日のワーク」も同じ価値
