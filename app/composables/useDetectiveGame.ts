import { ref, readonly, onUnmounted } from 'vue'
import type { LMSession, ChatMessage } from '~/composables/useLanguageModel'
import { buildDetectiveSystemPrompt } from '~/utils/prompts'

/** 探偵AIモードのゲーム状態 */
export type DetectiveGameStatus = 'idle' | 'loading' | 'playing' | 'declared' | 'solved'

/** AI回答者モードのJSONスキーマ */
const GUESSER_SCHEMA = {
  type: 'object',
  properties: {
    thought_process: { 
      type: 'string', 
      description: 'AIの推論プロセスや心の声（例：「殺人の可能性は低そうだ。次は職業を絞り込んでみよう。」）（50〜100字）' 
    },
    question: { 
      type: 'string', 
      description: 'ユーザーへの質問。必ず「はい」「いいえ」「関係ありません」で答えられるクローズド・クエスチョンにすること。（1文のみ）' 
    },
    is_final_guess: { 
      type: 'boolean', 
      description: '真相が完全に分かったと確信した場合のみ true にする。それ以外は false。' 
    }
  },
  required: ['thought_process', 'question', 'is_final_guess'],
  additionalProperties: false
}

/** 途中の不完全なJSON文字列からフィールド情報を抽出する */
export function parsePartialGuesserJson(raw: string) {
  let thoughtProcess = ''
  let question = ''
  let isFinalGuess = false

  try {
    const parsed = JSON.parse(raw)
    return {
      thoughtProcess: parsed.thought_process || '',
      question: parsed.question || '',
      isFinalGuess: !!parsed.is_final_guess
    }
  } catch {
    // thought_process抽出
    const thoughtMatch = raw.match(/"thought_process"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"?/)
    if (thoughtMatch) {
      thoughtProcess = thoughtMatch[1] || ''
    } else {
      const partialThoughtMatch = raw.match(/"thought_process"\s*:\s*"([^"]*)$/)
      if (partialThoughtMatch) {
        thoughtProcess = partialThoughtMatch[1] || ''
      }
    }

    // question抽出
    const questionMatch = raw.match(/"question"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"?/)
    if (questionMatch) {
      question = questionMatch[1] || ''
    } else {
      const partialQuestionMatch = raw.match(/"question"\s*:\s*"([^"]*)$/)
      if (partialQuestionMatch) {
        question = partialQuestionMatch[1] || ''
      }
    }

    // is_final_guess抽出
    const finalMatch = raw.match(/"is_final_guess"\s*:\s*(true|false)/)
    if (finalMatch) {
      isFinalGuess = finalMatch[1] === 'true'
    }
  }

  const unescapeString = (str: string) => {
    try {
      return JSON.parse(`"${str}"`)
    } catch {
      return str.replace(/\\"/g, '"').replace(/\\n/g, '\n')
    }
  }

  return {
    thoughtProcess: unescapeString(thoughtProcess),
    question: unescapeString(question),
    isFinalGuess
  }
}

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
      messages.value.push({
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
        thoughtProcess: '',
        isFinalGuess: false,
        isStreaming: true
      })

      const firstPrompt = '状況を理解しました。推理を始めます。'
      const stream = session.promptStreaming(firstPrompt, {
        responseConstraint: GUESSER_SCHEMA
      })
      const reader = stream.getReader()
      let rawText = ''
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          rawText += value
          const msg = messages.value[streamIdx]
          if (msg) {
            const parsed = parsePartialGuesserJson(rawText)
            msg.thoughtProcess = parsed.thoughtProcess
            msg.content = parsed.question
            msg.isFinalGuess = parsed.isFinalGuess
          }
        }
      } finally {
        reader.releaseLock()
      }

      const firstMsg = messages.value[streamIdx]
      if (firstMsg) {
        firstMsg.isStreaming = false
        const parsed = parsePartialGuesserJson(rawText)
        firstMsg.thoughtProcess = parsed.thoughtProcess
        firstMsg.content = parsed.question
        firstMsg.isFinalGuess = parsed.isFinalGuess

        if (firstMsg.isFinalGuess) {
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
  async function sendMessage(text: string, isGoodQuestion?: boolean) {
    if (!session || isSending.value || status.value !== 'playing') return

    isSending.value = true

    if (isGoodQuestion) {
      const lastAssistantMsg = [...messages.value].reverse().find(m => m.role === 'assistant')
      if (lastAssistantMsg) {
        lastAssistantMsg.isGoodQuestion = true
      }
    }

    messages.value.push({ id: crypto.randomUUID(), role: 'user', content: text })

    const streamIdx = messages.value.length
    messages.value.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      thoughtProcess: '',
      isFinalGuess: false,
      isStreaming: true
    })

    let rawText = ''
    try {
      const stream = session.promptStreaming(text, {
        responseConstraint: GUESSER_SCHEMA
      })
      const reader = stream.getReader()
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          rawText += value
          const msg = messages.value[streamIdx]
          if (msg) {
            const parsed = parsePartialGuesserJson(rawText)
            msg.thoughtProcess = parsed.thoughtProcess
            msg.content = parsed.question
            msg.isFinalGuess = parsed.isFinalGuess
          }
        }
      } finally {
        reader.releaseLock()
      }

      // 「isFinalGuess」がtrueなら推理宣言状態へ
      const lastMsg = messages.value[streamIdx]
      if (lastMsg) {
        const parsed = parsePartialGuesserJson(rawText)
        lastMsg.thoughtProcess = parsed.thoughtProcess
        lastMsg.content = parsed.question
        lastMsg.isFinalGuess = parsed.isFinalGuess

        if (lastMsg.isFinalGuess) {
          status.value = 'declared'
        }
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

  /** AIの推理が外れた後、対話を継続する */
  async function continueGame() {
    if (!session || isSending.value || status.value !== 'declared') return

    status.value = 'playing'
    await sendMessage('その推理は間違っています。別の角度から質問や推理を続けてください。')
  }

  /** AIの推理が当たった時、正解を伝えて喜びのリアクションを取得する */
  async function successGame() {
    if (!session || isSending.value || status.value !== 'declared') return

    status.value = 'solved'
    isSending.value = true
    messages.value.push({ id: crypto.randomUUID(), role: 'user', content: '正解です！その通りです！' })

    const streamIdx = messages.value.length
    messages.value.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      thoughtProcess: '',
      isFinalGuess: true,
      isStreaming: true
    })

    let rawText = ''
    try {
      const stream = session.promptStreaming(
        '正解です！おめでとうございます！あなたの推理は完全に正解でした。喜びの反応や、今回の推理の感想を日本語で述べてください。`question` の部分にそのリアクション（お祝い・感想・最後の挨拶など）を入力し、`is_final_guess` は true のままにしてください。',
        { responseConstraint: GUESSER_SCHEMA }
      )
      const reader = stream.getReader()
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          rawText += value
          const msg = messages.value[streamIdx]
          if (msg) {
            const parsed = parsePartialGuesserJson(rawText)
            msg.thoughtProcess = parsed.thoughtProcess
            msg.content = parsed.question
            msg.isFinalGuess = true
          }
        }
      } finally {
        reader.releaseLock()
      }

      const lastMsg = messages.value[streamIdx]
      if (lastMsg) {
        const parsed = parsePartialGuesserJson(rawText)
        lastMsg.thoughtProcess = parsed.thoughtProcess
        lastMsg.content = parsed.question
        lastMsg.isFinalGuess = true
      }
    } catch {
      const msg = messages.value[streamIdx]
      if (msg) msg.content = 'ありがとうございます！正解できて嬉しいです！'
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
    continueGame,
    successGame,
    reset
  }
}
