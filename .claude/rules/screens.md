---
paths:
  - "app/**/*.tsx"
---

# 画面実装ルール

## Expo Router
- ファイルベースルーティング。ファイル名がそのまま URL パスになる
- レイアウトは _layout.tsx で定義
- 画面遷移は `router.push()` / `router.back()` / `router.replace()`
- タブ画面は app/(tabs)/ 配下

## 画面構造
- 各画面は ScrollView でラップ（キーボード対応は KeyboardAvoidingView）
- 上部余白: paddingTop は AppHeader 使用時は不要、未使用時は 8px
- 下部余白: paddingBottom はタブバー高さ(60px) + SafeArea を考慮
- 水平余白: paddingHorizontal 16px（画面コンテンツ共通）

## 文言トーン（IMPORTANT）
- 命令形は絶対に使わない: ×「続けましょう」「頑張りましょう」
- 提案形を使う: ○「もし余裕があったら」「できる範囲で」「できたらいいな」
- 肯定的表現: ○「0日じゃないことが大事」「休むことも自己実現の一部」
- 「連続◯日」「ストリーク」の表示は禁止。「累計」「今月やれた日数」を使う
- 未達成の日のメッセージ: 「それでも大丈夫」「そんな日もあります」

## ヘッダー/フッター
- タブ画面（(tabs)/配下）: CustomTabBar を _layout.tsx で設定
- オンボーディング: AppHeader（戻るボタン付き）、タブバーなし
- ワーク画面: AppHeader（戻るボタン付き）、タブバーあり
- ホーム画面のみ AppHeader なし（挨拶セクションをインラインで表示）
