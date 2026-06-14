import { ref, readonly, onUnmounted } from 'vue'
import type { LMSession, ChatMessage } from '~/composables/useLanguageModel'
import type { Problem } from '~/data/problems'
import { buildQuizmasterSystemPrompt } from '~/utils/prompts'

/** 無限モードのゲーム状態 */
export type InfiniteGameStatus = 'idle' | 'generating' | 'loading' | 'playing' | 'solved'

/** AI生成問題のJSONスキーマ */
const PROBLEM_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: '問題タイトル（20文字以内）' },
    situation: { type: 'string', description: '謎めいた状況文（プレイヤーに見せる、50〜150字）' },
    truth: { type: 'string', description: '驚きのある真相（100〜200字）' }
  },
  required: ['title', 'situation', 'truth'],
  additionalProperties: false
}

const PROBLEM_GENERATION_PROMPT = `あなたは天才的な水平思考クイズ（ウミガメのスープ）の作家です。
以下の【条件】と【良問の例】を深く理解し、それらと同等のクオリティを持つ「新しいオリジナルの問題」を1問考えてください。

【条件】
- 状況文：客観的な事実のみを1〜3文で簡潔に書く。情報量は極力少なくする。
- 真相：物理的トリックではなく、「日常の盲点」「特定の職業」「勘違い」などを突いた合理的な理由にする。
- 整合性：状況文と真相の間に、論理的な矛盾や破綻が絶対にないようにする。
- 禁止事項：殺人、密室、犯罪、SF、超能力、言葉遊び（ダジャレ）。
- 表現の注意：真相の文章で「プレイヤーの固定観念が～」といったクイズの構造に関する解説は一切しないこと。物語の事実（誰がなぜそうしたのか）だけを記載する。

【良問の例】
例1:
title: 水と銃
situation: 男はレストランに入り「水を一杯ください」と言った。店員は銃を取り出して男に突きつけた。男は「ありがとう」と言って店を出た。なぜ？
truth: 男はひどい「しゃっくり」を止めるために水を頼んだ。店員はそれに気づき、男を驚かせてしゃっくりを止めるために銃（おもちゃ）を突きつけた。しゃっくりが止まった男は感謝して店を出た。`

/**
 * 無限モード composable
 * AIがその場で問題を生成して出題する無限モード
 */
export function useInfiniteGame() {
  const { createSession } = useLanguageModel()

  const status = ref<InfiniteGameStatus>('idle')
  const problem = ref<Problem | null>(null)
  const messages = ref<ChatMessage[]>([])
  const isSending = ref(false)
  const error = ref<string | null>(null)

  let session: LMSession | null = null

  onUnmounted(() => {
    session?.destroy()
  })

  /** AIで問題を生成してゲームを開始する */
  async function startGame() {
    status.value = 'generating'
    error.value = null
    messages.value = []
    problem.value = null

    try {
      // 1. 問題生成用の一時セッションを作成
      const genSession = await createSession()
      let generatedProblem: Problem

      try {
        const raw = await genSession.prompt(PROBLEM_GENERATION_PROMPT, {
          responseConstraint: PROBLEM_SCHEMA
        })
        const parsed = JSON.parse(raw) as { title: string, situation: string, truth: string }
        generatedProblem = { id: 0, ...parsed }
      } finally {
        genSession.destroy()
      }

      problem.value = generatedProblem
      status.value = 'loading'

      // 2. ゲーム用セッションを作成（システムプロンプトに生成した問題を埋め込む）
      session = await createSession({
        initialPrompts: [{ role: 'system', content: buildQuizmasterSystemPrompt(generatedProblem) }]
      })
      status.value = 'playing'
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
      status.value = 'idle'
    }
  }

  /** プレイヤーのメッセージを送信してAIのストリーミング応答を受信する */
  async function sendMessage(text: string) {
    if (!session || isSending.value || status.value !== 'playing') return

    isSending.value = true
    messages.value.push({ id: crypto.randomUUID(), role: 'user', content: text })

    const streamIdx = messages.value.length
    messages.value.push({ id: crypto.randomUUID(), role: 'assistant', content: '', isStreaming: true })

    try {
      const stream = session.promptStreaming(text)
      const reader = stream.getReader()
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const msg = messages.value[streamIdx]
          if (msg) msg.content += value
        }
      } finally {
        reader.releaseLock()
      }

      const lastMsg = messages.value[streamIdx]
      if (lastMsg && lastMsg.content.includes('正解です')) {
        status.value = 'solved'
      }
    } catch {
      const msg = messages.value[streamIdx]
      if (msg) msg.content = '[エラーが発生しました。もう一度お試しください。]'
    } finally {
      const msg = messages.value[streamIdx]
      if (msg) msg.isStreaming = false
      isSending.value = false
    }
  }

  /** 真相を開示してゲームを終了する */
  function revealTruth() {
    status.value = 'solved'
  }

  /** ゲームをリセットしてアイドル状態に戻す */
  function reset() {
    session?.destroy()
    session = null
    status.value = 'idle'
    problem.value = null
    messages.value = []
    error.value = null
  }

  return {
    status: readonly(status),
    problem: readonly(problem),
    messages: readonly(messages),
    isSending: readonly(isSending),
    error: readonly(error),
    startGame,
    sendMessage,
    revealTruth,
    reset
  }
}
