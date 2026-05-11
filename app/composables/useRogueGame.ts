import { ref, readonly, onUnmounted } from 'vue'
import type { LMSession, ChatMessage } from '~/composables/useLanguageModel'
import type { Problem } from '~/data/problems'
import { buildQuizmasterSystemPrompt } from '~/utils/prompts'

/** ローグライクモードのゲーム状態 */
export type RogueGameStatus = 'idle' | 'generating' | 'loading' | 'playing' | 'solved'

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

const PROBLEM_GENERATION_PROMPT = `ウミガメのスープ（水平思考クイズ）の新しい問題を日本語で1問考えてください。
条件：
- 状況は短く謎めいていて、一見理由がわからないものにしてください
- 真相は意外性・ひねりがあり、状況を鮮やかに解き明かすものにしてください
- 実在する有名問題は避け、オリジナルのものにしてください`

/**
 * ローグライクモード composable
 * AIがその場で問題を生成して出題する無限モード
 */
export function useRogueGame() {
  const { createSession } = useLanguageModel()

  const status = ref<RogueGameStatus>('idle')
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
