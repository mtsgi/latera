import { ref, readonly, onUnmounted } from 'vue'
import type { LMSession, ChatMessage } from '~/composables/useLanguageModel'
import { buildDetectiveSystemPrompt } from '~/utils/prompts'

/** 探偵AIモードのゲーム状態 */
export type DetectiveGameStatus = 'idle' | 'loading' | 'playing' | 'declared'

/**
 * 探偵AIモード composable
 * プレイヤーが状況文を考え、AIが探偵として真相を推理する逆転モード
 */
export function useDetectiveGame() {
  const { createSession } = useLanguageModel()

  const status = ref<DetectiveGameStatus>('idle')
  const situation = ref('')
  const messages = ref<ChatMessage[]>([])
  const isSending = ref(false)
  const error = ref<string | null>(null)

  let session: LMSession | null = null

  onUnmounted(() => {
    session?.destroy()
  })

  /**
   * プレイヤーの状況文を受け取り、探偵AIセッションを開始する
   * AIは初回メッセージとして最初の質問を自動送信する
   */
  async function startGame(inputSituation: string) {
    if (!inputSituation.trim()) return

    status.value = 'loading'
    error.value = null
    messages.value = []
    situation.value = inputSituation.trim()

    try {
      session = await createSession({
        initialPrompts: [
          { role: 'system', content: buildDetectiveSystemPrompt(situation.value) }
        ]
      })

      // AI探偵の最初の質問を自動生成
      const streamIdx = messages.value.length
      messages.value.push({ id: crypto.randomUUID(), role: 'assistant', content: '', isStreaming: true })

      const firstPrompt = '状況を理解しました。推理を始めます。'
      const stream = session.promptStreaming(firstPrompt)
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

      const firstMsg = messages.value[streamIdx]
      if (firstMsg) {
        firstMsg.isStreaming = false
        if (firstMsg.content.includes('【推理】')) {
          status.value = 'declared'
          return
        }
      }

      status.value = 'playing'
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
      status.value = 'idle'
    }
  }

  /** プレイヤーの回答を送信してAIの次の質問 or 推理宣言を受信する */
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

      // 「【推理】」が含まれていたら推理宣言状態へ
      const lastMsg = messages.value[streamIdx]
      if (lastMsg && lastMsg.content.includes('【推理】')) {
        status.value = 'declared'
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

  /** ゲームをリセットしてアイドル状態に戻す */
  function reset() {
    session?.destroy()
    session = null
    status.value = 'idle'
    situation.value = ''
    messages.value = []
    error.value = null
  }

  return {
    status: readonly(status),
    situation: readonly(situation),
    messages: readonly(messages),
    isSending: readonly(isSending),
    error: readonly(error),
    startGame,
    sendMessage,
    reset
  }
}
