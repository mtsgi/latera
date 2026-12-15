# Latera（ラテラ）

オンデバイスの AI API「[Prompt API](https://developer.chrome.com/docs/ai/prompt-api)」および外部 AI エージェント（ChatGPT・Muse 等）に対応したウミガメのスープ（水平思考クイズ）アプリ。

## ゲームモード

### オンデバイス AI モード（Prompt API 対応ブラウザ向け）

会話処理はすべてデバイス内で完結し、会話内容は外部サーバーへ送信されません。

#### 🐢 王道モード（Classic）
事前に用意した定番問題集から AI がランダムに出題。プレイヤーが「はい」「いいえ」で質問して真相を当てるオーソドックスなスタイル。

#### ✨ 無限モード（Infinite）
AI がその場でオリジナル問題を生成して出題。毎回違う謎に挑む無限モード。

#### 🔍 探偵AIモード（Detective AI）
プレイヤーが謎の状況を入力し、AI 探偵が推理で真相を解き明かす逆転モード。

### 外部 AI モード（Prompt API 不要・スマホ対応）

#### 🤖 エージェントモード（Agent Mode）
Prompt API 非対応のスマートフォン等でも、ChatGPT や Muse などのブラウザ操作可能な外部 AI エージェントを使って **王道・無限・探偵AIの 3 種類すべての遊び方** を楽しめるモードです。案内ページ（`/game/agent`）で遊び方を選び、コピーしたプロンプトを外部 AI に渡すことで、外部 AI が各モードの専用ページを読み取り、チャット内でゲームを進行します。

| モード | 専用ページ | 概要 | AI の役割 |
|---|---|---|---|
| 王道 | `/agent` | 既存問題集からランダムに出題 | 出題者 |
| 無限 | `/agent/infinite` | ガイドラインに沿って外部 AI が新しい問題を生成して出題 | 問題生成・出題者 |
| 探偵AI | `/agent/detective` | プレイヤーが考えた謎を外部 AI が自然言語で質問・推理 | 回答者 |

> **注意**: エージェントモードでの会話内容や問題データの取り扱いは、利用する外部 AI サービスの利用規約・プライバシーポリシーに従います。また、専用ページ（`/agent`・`/agent/infinite`・`/agent/detective`）は `noindex` を設定した公開ページであり、真相の機密性を保証するものではありません。

## 技術スタック

- **Nuxt 4** + **Vue 3** + **TypeScript**（SSG 静的サイト生成）
- **Nuxt UI v4**（コンポーネント・Tailwind CSS）
- **Prompt API**（オンデバイス LLM：既存 3 モード）
- **Vitest**（ユニットテスト / Nuxt テスト）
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
| `npm run generate` | 静的サイト生成（GitHub Pages 向け：`NUXT_APP_BASE_URL=/latera/` 対応） |
| `npm run test` | 全テスト実行 |
| `npm run test:unit` | ユニットテストのみ |
| `npm run test:nuxt` | Nuxt 環境テストのみ |
| `npm run lint` | ESLint チェック |
| `npm run typecheck` | TypeScript 型チェック |

## ディレクトリ構成

```
app/
  components/
    GameChat.vue           # チャットUIコンポーネント（オンデバイスAIモード共通）
    ModelDownloadModal.vue # モデルダウンロード進捗モーダル
    ModeSelector.vue       # トップページのモード選択カード（4モード）
  composables/
    useLanguageModel.ts    # Prompt API ラッパー（シングルトン状態）
    useClassicGame.ts      # 王道モードロジック
    useInfiniteGame.ts     # 無限モードロジック
    useDetectiveGame.ts    # 探偵AIモードロジック
  data/
    problems.ts            # 定番問題集データ（10問）
  layouts/
    default.vue            # 通常ページレイアウト（ヘッダー・フッター）
    agent.vue              # /agent* 専用ミニマルレイアウト
  pages/
    index.vue              # トップページ（モード選択）
    privacy.vue            # プライバシーポリシー
    terms.vue              # 利用規約
    agent/
      index.vue            # AIエージェント専用 王道モード問題ページ（/agent, noindex）
      infinite.vue         # AIエージェント専用 無限モードガイドページ（/agent/infinite, noindex）
      detective.vue        # AIエージェント専用 探偵AIモードガイドページ（/agent/detective, noindex）
    game/
      classic.vue          # 王道モードページ
      infinite.vue         # 無限モードページ
      detective.vue        # 探偵AIモードページ
      agent.vue            # エージェントモード案内ページ（プレイヤー向け・3モード切替）
  utils/
    prompts.ts             # 出題者・無限・探偵・エージェントモード用プロンプト／ルール／URL生成
test/
  unit/
    problems.test.ts       # 問題データ・選択処理のユニットテスト
    agentPrompts.test.ts   # エージェントモード・共通プロンプトのユニットテスト
    detectiveParser.test.ts
  nuxt/
    agentPages.test.ts     # エージェントモード関連ページの統合テスト
    gameChat.test.ts       # GameChat コンポーネント回帰テスト
```
