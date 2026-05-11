import { ref, readonly, onUnmounted } from 'vue'
import type { LMSession, ChatMessage } from '~/composables/useLanguageModel'
import { getRandomProblem } from '~/data/problems'
import type { Problem } from '~/data/problems'
import { buildQuizmasterSystemPrompt } from '~/utils/prompts'

/** 王道モードのゲーム状態 */
export type ClassicGameStatus = 'idle' | 'loading' | 'playing' | 'solved'

/**
 * 王道モード composable
 * 事前に用意した問題集からランダムに出題し、AIが回答者として振る舞う
 */
export function useClassicGame() {
  const { createSession } = useLanguageModel()

  const status = ref<ClassicGameStatus>('idle')
  const problem = ref<Problem | null>(null)
  const messages = ref<ChatMessage[]>([])
  const isSending = ref(false)
  const error = ref<string | null>(null)

  let session: LMSession | null = null

  onUnmounted(() => {
    session?.destroy()
  })

  /** ゲームを開始する: ランダム問題を選択してAIセッションを作成 */
  async function startGame() {
    status.value = 'loading'
    error.value = null
    messages.value = []

    const selected = getRandomProblem()
    problem.value = selected

    try {
      session = await createSession({
        initialPrompts: [{ role: 'system', content: buildQuizmasterSystemPrompt(selected) }]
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

      // AIが「正解」と宣言したらゲームクリア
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
