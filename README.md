# Latera（ラテラ）

オンデバイスの AI API「[Prompt API](https://developer.chrome.com/docs/ai/prompt-api)」を使ったウミガメのスープ（水平思考クイズ）アプリ。

## ゲームモード

### 🐢 王道モード（Classic）
事前に用意した定番問題集から AI がランダムに出題。プレイヤーが「はい」「いいえ」で質問して真相を当てるオーソドックスなスタイル。

### ✨ ローグライクモード（Roguelike）
AI がその場でオリジナル問題を生成して出題。毎回違う謎に挑む無限モード。

### 🔍 探偵AIモード（Detective AI）
プレイヤーが謎の状況を入力し、AI 探偵が推理で真相を解き明かす逆転モード。

## 技術スタック

- **Nuxt 4** + **Vue 3** + **TypeScript**
- **Nuxt UI v4**（コンポーネント・Tailwind CSS）
- **Prompt API**（オンデバイス LLM）
- **Vitest**（ユニットテスト）
- **SCSS Scoped**（カスタムスタイル）

## セットアップ

```bash
npm install
npm run dev
```

## スクリプト

| コマンド | 説明 |
|---|---|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | 本番ビルド |
| `npm run test` | 全テスト実行 |
| `npm run test:unit` | ユニットテストのみ |
| `npm run lint` | ESLint チェック |
| `npm run typecheck` | TypeScript 型チェック |

## ディレクトリ構成

```
app/
  components/
    GameChat.vue          # チャットUIコンポーネント（全モード共通）
    ModelDownloadModal.vue # モデルダウンロード進捗モーダル
    ModeSelector.vue      # トップページのモード選択カード
  composables/
    useLanguageModel.ts   # Prompt API ラッパー（シングルトン状態）
    useClassicGame.ts     # 王道モードロジック
    useRogueGame.ts       # ローグライクモードロジック
    useDetectiveGame.ts   # 探偵AIモードロジック
  data/
    problems.ts           # 定番問題集データ（10問）
  pages/
    index.vue             # トップページ（モード選択）
    game/
      classic.vue         # 王道モードページ
      rogue.vue           # ローグライクモードページ
      detective.vue       # 探偵AIモードページ
test/
  unit/
    problems.test.ts      # 問題データのユニットテスト
```

