import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import GameChat from '~/components/GameChat.vue'
import type { ChatMessage } from '~/composables/useLanguageModel'

/** テスト用の Web Speech API モック型 */
interface MockSpeechRecognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
  start: ReturnType<typeof vi.fn>
  stop: ReturnType<typeof vi.fn>
  abort: ReturnType<typeof vi.fn>
}

describe('GameChat コンポーネント回帰テスト', () => {
  const originalSpeechRecognition = (window as unknown as Record<string, unknown>).SpeechRecognition
  const originalWebkitSpeechRecognition = (window as unknown as Record<string, unknown>).webkitSpeechRecognition

  afterEach(() => {
    ;(window as unknown as Record<string, unknown>).SpeechRecognition = originalSpeechRecognition
    ;(window as unknown as Record<string, unknown>).webkitSpeechRecognition = originalWebkitSpeechRecognition
    vi.restoreAllMocks()
  })

  it('メッセージ表示・クイックリプライ送信・「いい質問！」トグルが正常に動作する', async () => {
    const messages: ChatMessage[] = [
      {
        id: 'msg-1',
        role: 'assistant',
        content: '男はレストランにいましたか？',
        thoughtProcess: '場所を特定する',
        isFinalGuess: false
      }
    ]

    const wrapper = await mountSuspended(GameChat, {
      props: {
        messages,
        quickReplies: ['はい', 'いいえ'],
        showThoughts: true,
        showGoodQuestionToggle: true
      }
    })

    expect(wrapper.text()).toContain('男はレストランにいましたか？')
    expect(wrapper.text()).toContain('場所を特定する')

    // 「いい質問！」スイッチをオンにしてクイックリプライ送信
    const goodQuestionSwitch = wrapper.get('[role="switch"]')
    await goodQuestionSwitch.trigger('click')
    await nextTick()

    const yesBtn = wrapper.findAll('button').find(btn => btn.text().trim() === 'はい')
    expect(yesBtn).toBeDefined()
    await yesBtn!.trigger('click')
    await nextTick()

    const emitted = wrapper.emitted('send')
    expect(emitted).toBeDefined()
    expect(emitted![0]).toEqual(['（いい質問！）はい', true])
  })

  it('Web Speech API の音声認識結果入力・エラー処理・アンマウント時の中断処理が動作する', async () => {
    const createdInstances: MockSpeechRecognition[] = []
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    class FakeSpeechRecognition implements MockSpeechRecognition {
      continuous = true
      interimResults = true
      lang = ''
      onresult: MockSpeechRecognition['onresult'] = null
      onend: MockSpeechRecognition['onend'] = null
      onerror: MockSpeechRecognition['onerror'] = null
      start = vi.fn()
      stop = vi.fn()
      abort = vi.fn()

      constructor() {
        createdInstances.push(this)
      }
    }

    ;(window as unknown as Record<string, unknown>).SpeechRecognition = FakeSpeechRecognition

    const wrapper = await mountSuspended(GameChat, {
      props: {
        messages: []
      }
    })

    const instance = createdInstances[0]
    expect(instance).toBeDefined()
    expect(instance!.lang).toBe('ja-JP')
    expect(instance!.continuous).toBe(false)
    expect(instance!.interimResults).toBe(false)

    // 音声認識結果を入力欄へ反映し、送信できることを確認
    instance!.onresult?.({
      results: [[{ transcript: '男は病気でしたか？' }]]
    })
    await nextTick()

    const sendBtn = wrapper.findAll('button').find(btn => btn.text().includes('送信'))
    expect(sendBtn).toBeDefined()
    await sendBtn!.trigger('click')
    await nextTick()

    expect(wrapper.emitted('send')?.[0]).toEqual(['男は病気でしたか？', false])

    // 音声認識エラー時にエラーログが出力されることを確認
    instance!.onerror?.({ error: 'no-speech' })
    expect(consoleErrorSpy).toHaveBeenCalledWith('Speech recognition error:', 'no-speech')

    // アンマウント時に abort() が呼ばれることを確認
    wrapper.unmount()
    expect(instance!.abort).toHaveBeenCalledTimes(1)
  })
})
