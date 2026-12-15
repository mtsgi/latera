import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import GameAgentPage from '~/pages/game/agent.vue'
import AgentClassicPage from '~/pages/agent/index.vue'
import AgentInfinitePage from '~/pages/agent/infinite.vue'
import AgentDetectivePage from '~/pages/agent/detective.vue'
import { problems } from '~/data/problems'
import { INFINITE_SAMPLE_PROBLEM } from '~/utils/prompts'

/** Reka UI のタブトリガーをクリックして切り替えるヘルパー */
async function selectModeTab(wrapper: VueWrapper, label: string) {
  const tabs: DOMWrapper<Element>[] = wrapper.findAll('[role="tab"]')
  const target = tabs.find(tab => tab.text().includes(label))
  expect(target, `タブ「${label}」が見つかること`).toBeDefined()
  await target!.trigger('mousedown', { button: 0, ctrlKey: false })
  await target!.trigger('click')
  await nextTick()
}

describe('エージェントモード ページ統合テスト', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('/game/agent（プレイヤー向け案内ページ）', () => {
    it('初期状態で王道モードが選択され、3モード切り替えで概要・AIの役割・プロンプト・URLが更新される', async () => {
      const wrapper = await mountSuspended(GameAgentPage)

      // 初期状態: 王道モード
      expect(wrapper.get('[data-testid="agent-mode-role"]').text()).toContain('出題者')
      expect(wrapper.get('[data-testid="agent-mode-summary"]').text()).toContain('既存問題集から出題')
      expect(wrapper.get('[data-testid="prompt-card-heading"]').text()).toBe('出題依頼プロンプト')
      const classicPrompt = wrapper.get('[data-testid="prompt-preview"]').text()
      expect(classicPrompt).toContain('/agent')
      expect(classicPrompt).not.toContain('/agent/infinite')
      expect(classicPrompt).not.toContain('/agent/detective')

      // 無限モードへ切り替え
      await selectModeTab(wrapper, '無限')
      expect(wrapper.get('[data-testid="agent-mode-role"]').text()).toContain('問題生成・出題者')
      expect(wrapper.get('[data-testid="agent-mode-summary"]').text()).toContain('新しい問題を生成して出題')
      expect(wrapper.get('[data-testid="prompt-card-heading"]').text()).toBe('出題依頼プロンプト')
      expect(wrapper.get('[data-testid="prompt-preview"]').text()).toContain('/agent/infinite')

      // 探偵AIモードへ切り替え
      await selectModeTab(wrapper, '探偵AI')
      expect(wrapper.get('[data-testid="agent-mode-role"]').text()).toContain('回答者')
      expect(wrapper.get('[data-testid="agent-mode-summary"]').text()).toContain('プレイヤーが考えた謎を推理')
      expect(wrapper.get('[data-testid="prompt-card-heading"]').text()).toBe('推理依頼プロンプト')
      const detectivePrompt = wrapper.get('[data-testid="prompt-preview"]').text()
      expect(detectivePrompt).toContain('/agent/detective')
      expect(detectivePrompt).not.toContain('JSON')
    })

    it('モード切り替え時にコピー成功・失敗状態がリセットされる', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        configurable: true
      })

      const wrapper = await mountSuspended(GameAgentPage)
      const copyButton = wrapper.get('[data-testid="copy-prompt-button"]')

      // コピー成功
      await copyButton.trigger('click')
      await nextTick()
      expect(writeTextMock).toHaveBeenCalledTimes(1)
      expect(copyButton.text()).toContain('プロンプトをコピーしました！')

      // モード切り替えでコピー成功表示がリセットされる
      await selectModeTab(wrapper, '無限')
      expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).toContain('プロンプトをコピー')
      expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).not.toContain('コピーしました')

      // コピー失敗を再現（Clipboard API と execCommand の双方が失敗）
      writeTextMock.mockRejectedValueOnce(new Error('Clipboard unavailable'))
      const originalExecCommand = document.execCommand
      document.execCommand = vi.fn().mockReturnValue(false)
      try {
        await wrapper.get('[data-testid="copy-prompt-button"]').trigger('click')
        await nextTick()
        expect(wrapper.text()).toContain('自動コピーに失敗しました')

        // モード切り替えでエラー表示がリセットされる
        await selectModeTab(wrapper, '探偵AI')
        expect(wrapper.text()).not.toContain('自動コピーに失敗しました')
      } finally {
        document.execCommand = originalExecCommand
      }
    })

    it('どのモードでも問題の真相を表示せず、専用ページへのリンクを含めない', async () => {
      const wrapper = await mountSuspended(GameAgentPage)
      const tabLabels = ['王道', '無限', '探偵AI']

      for (const label of tabLabels) {
        await selectModeTab(wrapper, label)
        const text = wrapper.text()
        for (const problem of problems) {
          expect(text).not.toContain(problem.truth)
        }
        expect(text).not.toContain(INFINITE_SAMPLE_PROBLEM.truth)

        const agentLinks = wrapper.findAll('a').filter((a) => {
          const href = a.attributes('href') ?? ''
          return href === '/agent' || href.startsWith('/agent/') || href.endsWith('/agent')
        })
        expect(agentLinks).toHaveLength(0)
      }
    })

    it('非同期コピー処理中にモードを切り替えた場合、古いコピー成功で新モードの状態を上書きしない', async () => {
      let resolveCopy!: () => void
      const writeTextMock = vi.fn().mockImplementation(() => new Promise<void>((resolve) => {
        resolveCopy = resolve
      }))
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        configurable: true
      })

      const wrapper = await mountSuspended(GameAgentPage)
      const classicPrompt = wrapper.get('[data-testid="prompt-preview"]').text()

      // 王道モードでコピー開始（Promise はまだ未解決）
      await wrapper.get('[data-testid="copy-prompt-button"]').trigger('click')
      expect(writeTextMock).toHaveBeenCalledWith(classicPrompt)

      // 完了前に無限モードへ切り替え
      await selectModeTab(wrapper, '無限')
      expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).toContain('プロンプトをコピー')
      expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).not.toContain('コピーしました')

      // 古いコピー処理が後から成功しても、無限モードのコピー状態を上書きしない
      resolveCopy()
      await Promise.resolve()
      await nextTick()

      expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).toContain('プロンプトをコピー')
      expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).not.toContain('コピーしました')
    })

    it('非同期コピー処理中にモードを切り替えた場合、古いコピー失敗でフォールバックやエラー表示を実行しない', async () => {
      let rejectCopy!: (reason?: unknown) => void
      const writeTextMock = vi.fn().mockImplementation(() => new Promise<void>((_, reject) => {
        rejectCopy = reject
      }))
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        configurable: true
      })

      const originalExecCommand = document.execCommand
      const execCommandMock = vi.fn().mockReturnValue(false)
      document.execCommand = execCommandMock

      try {
        const wrapper = await mountSuspended(GameAgentPage)

        // 王道モードでコピー開始（Promise はまだ未解決）
        await wrapper.get('[data-testid="copy-prompt-button"]').trigger('click')
        expect(writeTextMock).toHaveBeenCalledTimes(1)

        // 完了前に探偵AIモードへ切り替え
        await selectModeTab(wrapper, '探偵AI')

        // 古いコピー処理が後から失敗しても、フォールバック実行・エラー表示を行わない
        rejectCopy(new Error('Clipboard unavailable'))
        await Promise.resolve()
        await Promise.resolve()
        await nextTick()

        expect(execCommandMock).not.toHaveBeenCalled()
        expect(wrapper.text()).not.toContain('自動コピーに失敗しました')
        expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).toContain('プロンプトをコピー')
      } finally {
        document.execCommand = originalExecCommand
      }
    })

    it('連続コピー実行時に古いコピー失敗が新しいコピー成功状態を上書きしない', async () => {
      let rejectFirst!: (reason?: unknown) => void
      let resolveSecond!: () => void
      const writeTextMock = vi.fn()
        .mockImplementationOnce(() => new Promise<void>((_, reject) => {
          rejectFirst = reject
        }))
        .mockImplementationOnce(() => new Promise<void>((resolve) => {
          resolveSecond = resolve
        }))

      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        configurable: true
      })

      const originalExecCommand = document.execCommand
      const execCommandMock = vi.fn().mockReturnValue(false)
      document.execCommand = execCommandMock

      try {
        const wrapper = await mountSuspended(GameAgentPage)
        const copyButton = wrapper.get('[data-testid="copy-prompt-button"]')

        // 1回目（遅延失敗）と2回目（先に成功）を連続実行
        await copyButton.trigger('click')
        await copyButton.trigger('click')
        expect(writeTextMock).toHaveBeenCalledTimes(2)

        resolveSecond()
        await Promise.resolve()
        await nextTick()
        expect(copyButton.text()).toContain('プロンプトをコピーしました！')

        // 1回目が後から失敗しても2回目の成功状態を維持する
        rejectFirst(new Error('Stale copy failed'))
        await Promise.resolve()
        await Promise.resolve()
        await nextTick()

        expect(execCommandMock).not.toHaveBeenCalled()
        expect(copyButton.text()).toContain('プロンプトをコピーしました！')
        expect(wrapper.text()).not.toContain('自動コピーに失敗しました')
      } finally {
        document.execCommand = originalExecCommand
      }
    })

    it('非同期コピー処理中にアンマウントされてもフォールバックやタイマーを実行しない', async () => {
      let rejectCopy!: (reason?: unknown) => void
      const writeTextMock = vi.fn().mockImplementation(() => new Promise<void>((_, reject) => {
        rejectCopy = reject
      }))
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        configurable: true
      })

      const originalExecCommand = document.execCommand
      const execCommandMock = vi.fn().mockReturnValue(true)
      document.execCommand = execCommandMock

      try {
        const wrapper = await mountSuspended(GameAgentPage)
        await wrapper.get('[data-testid="copy-prompt-button"]').trigger('click')

        wrapper.unmount()

        rejectCopy(new Error('Clipboard rejected after unmount'))
        await Promise.resolve()
        await Promise.resolve()
        await nextTick()

        expect(execCommandMock).not.toHaveBeenCalled()
      } finally {
        document.execCommand = originalExecCommand
      }
    })

    it('Clipboard API 失敗時のフォールバックでコピー開始時のプロンプト文字列が使用される', async () => {
      const writeTextMock = vi.fn().mockRejectedValue(new Error('Clipboard denied'))
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: writeTextMock },
        configurable: true
      })

      let copiedTextareaValue = ''
      const originalExecCommand = document.execCommand
      document.execCommand = vi.fn().mockImplementation(() => {
        const textarea = document.body.querySelector('textarea[readonly]') as HTMLTextAreaElement | null
        copiedTextareaValue = textarea?.value ?? ''
        return true
      })

      try {
        const wrapper = await mountSuspended(GameAgentPage)
        await selectModeTab(wrapper, '無限')
        const expectedPrompt = wrapper.get('[data-testid="prompt-preview"]').text()

        await wrapper.get('[data-testid="copy-prompt-button"]').trigger('click')
        await Promise.resolve()
        await nextTick()

        expect(writeTextMock).toHaveBeenCalledWith(expectedPrompt)
        expect(copiedTextareaValue).toBe(expectedPrompt)
        expect(wrapper.get('[data-testid="copy-prompt-button"]').text()).toContain('プロンプトをコピーしました！')
      } finally {
        document.execCommand = originalExecCommand
      }
    })
  })

  describe('/agent（王道モード専用ページ）', () => {
    it('問題データと出題ルールを表示し、ボタン押下で別の問題に切り替わる', async () => {
      const wrapper = await mountSuspended(AgentClassicPage)
      const initialId = wrapper.get('[data-testid="problem-id"]').text().trim()

      expect(initialId.length).toBeGreaterThan(0)
      expect(wrapper.get('[data-testid="problem-title"]').text().trim().length).toBeGreaterThan(0)
      expect(wrapper.get('[data-testid="problem-situation"]').text().trim().length).toBeGreaterThan(0)
      expect(wrapper.get('[data-testid="problem-truth"]').text().trim().length).toBeGreaterThan(0)
      expect(wrapper.text()).toContain('出題者向けルール')

      const switchButton = wrapper.findAll('button').find(btn => btn.text().includes('別の問題を取得する'))
      expect(switchButton).toBeDefined()
      await switchButton!.trigger('click')
      await nextTick()

      const nextId = wrapper.get('[data-testid="problem-id"]').text().trim()
      expect(nextId).not.toBe(initialId)
    })
  })

  describe('/agent/infinite（無限モード専用ページ）', () => {
    it('問題生成ガイドライン・良問サンプル・整合性ルール・出題ルール・次問題ルールを表示する', async () => {
      const wrapper = await mountSuspended(AgentInfinitePage)
      const text = wrapper.text()

      expect(text).toContain('水平思考クイズの問題生成ガイドライン')
      expect(text).toContain('良問のサンプル')
      expect(text).toContain('そのまま出題しないこと')
      expect(wrapper.get('[data-testid="sample-title"]').text()).toContain(INFINITE_SAMPLE_PROBLEM.title)
      expect(wrapper.get('[data-testid="sample-situation"]').text()).toContain(INFINITE_SAMPLE_PROBLEM.situation)
      expect(wrapper.get('[data-testid="sample-truth"]').text()).toContain(INFINITE_SAMPLE_PROBLEM.truth)
      expect(text).toContain('状況文・真相の整合性に関するルール')
      expect(text).toContain('出題者向け進行ルール')
      expect(text).toContain('次の問題を生成する際のルール')
    })
  })

  describe('/agent/detective（探偵AIモード専用ページ）', () => {
    it('進行手順・推理ルール・最終推理ルールを表示し、JSON出力を要求しない', async () => {
      const wrapper = await mountSuspended(AgentDetectivePage)
      const text = wrapper.text()

      expect(text).toContain('ゲーム進行手順')
      expect(text).toContain('推理・質問のルール')
      expect(text).toContain('最終推理と判定時のルール')
      expect(text).toContain('いい質問！')
      expect(text).not.toContain('JSON')
      expect(text).not.toContain('thought_process')
      expect(text).not.toContain('is_final_guess')
    })
  })
})
