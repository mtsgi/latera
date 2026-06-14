import { ref, readonly } from 'vue'

/** Prompt API の利用可否状態 */
export type ModelStatus = 'unknown' | 'unavailable' | 'available'

/** ゲーム内チャットメッセージ */
export interface ChatMessage {
  /** メッセージの一意ID */
  id: string
  /** 送信者ロール */
  role: 'user' | 'assistant'
  /** メッセージ本文（ストリーミング中は逐次更新） */
  content: string
  /** ストリーミング中かどうか */
  isStreaming?: boolean
  /** AIの心の声（推論プロセス） */
  thoughtProcess?: string
  /** 真相に気づいた（推理宣言）かどうか */
  isFinalGuess?: boolean
  /** いい質問マークがついたかどうか（探偵モード用） */
  isGoodQuestion?: boolean
}

/** LanguageModel セッションの簡易型（@types/dom-chromium-ai 未導入時のフォールバック） */
export interface LMSession {
  prompt(input: string, options?: Record<string, unknown>): Promise<string>
  promptStreaming(input: string, options?: Record<string, unknown>): ReadableStream<string>
  destroy(): void
  clone(): Promise<LMSession>
}

/** createSession に渡すオプション */
export interface CreateSessionOptions {
  /** システムプロンプトを含む初期会話履歴 */
  initialPrompts?: Array<{ role: 'system' | 'user' | 'assistant', content: string }>
  /** 中断シグナル */
  signal?: AbortSignal
}

// --- モジュールレベルのシングルトン状態（全コンポーネントで共有） ---
const _downloadProgress = ref(0)
const _isDownloading = ref(false)
const _modelStatus = ref<ModelStatus>('unknown')

/** expectedInputs / expectedOutputs の共通設定（日本語） */
const SESSION_LANGUAGE_OPTIONS = {
  expectedInputs: [{ type: 'text', languages: ['ja'] }],
  expectedOutputs: [{ type: 'text', languages: ['ja'] }]
} as const

/**
 * Prompt API (オンデバイス LLM) ラッパー composable
 * モデルのダウンロード進捗など共通状態をシングルトンで管理する
 */
export function useLanguageModel() {
  /**
   * Prompt API の利用可否を確認し、_modelStatus を更新する
   * @returns 利用可能なら true
   */
  async function checkAvailability(): Promise<boolean> {
    if (!import.meta.client || !('LanguageModel' in window)) {
      _modelStatus.value = 'unavailable'
      return false
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const lm = (window as any).LanguageModel
      const avail: string = await lm.availability(SESSION_LANGUAGE_OPTIONS)
      if (avail === 'unavailable') {
        _modelStatus.value = 'unavailable'
        return false
      }
      _modelStatus.value = 'available'
      return true
    } catch {
      _modelStatus.value = 'unavailable'
      return false
    }
  }

  /**
   * LanguageModel セッションを作成する
   * モデルのダウンロードが必要な場合は進捗を共有状態へ反映し、
   * 完了後にモーダルを自動で閉じる
   */
  async function createSession(options: CreateSessionOptions = {}): Promise<LMSession> {
    if (!import.meta.client || !('LanguageModel' in window)) {
      throw new Error('Prompt API が利用できません')
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lm = (window as any).LanguageModel

    const session: LMSession = await lm.create({
      ...SESSION_LANGUAGE_OPTIONS,
      ...options,
      monitor(m: EventTarget) {
        m.addEventListener('downloadprogress', (e: Event) => {
          const pe = e as ProgressEvent
          _isDownloading.value = true
          // Chrome Prompt API: e.loaded は 0〜1 の小数
          _downloadProgress.value = Math.min(100, Math.round(pe.loaded * 100))
        })
      }
    })

    _isDownloading.value = false
    _downloadProgress.value = 0
    return session
  }

  return {
    /** モデルのダウンロード進捗 (0〜100) */
    downloadProgress: readonly(_downloadProgress),
    /** モデルダウンロード中かどうか */
    isDownloading: readonly(_isDownloading),
    /** モデルの利用可否状態 */
    modelStatus: readonly(_modelStatus),
    checkAvailability,
    createSession
  }
}
