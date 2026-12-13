import { describe, expect, it } from 'vitest'
import { problems } from '../../app/data/problems'
import {
  AGENT_QUIZMASTER_RULES,
  buildAgentPageUrl,
  buildAgentRequestPrompt,
  buildQuizmasterSystemPrompt
} from '../../app/utils/prompts'

describe('buildAgentPageUrl()', () => {
  it('localhost とデフォルトベースパス "/" から正しい URL を生成する', () => {
    expect(buildAgentPageUrl('http://localhost:3000', '/')).toBe('http://localhost:3000/agent')
  })

  it('origin の末尾スラッシュを正規化して URL を生成する', () => {
    expect(buildAgentPageUrl('http://localhost:3000/', '/')).toBe('http://localhost:3000/agent')
  })

  it('GitHub Pages のベースパス "/latera/" を考慮して URL を生成する', () => {
    expect(buildAgentPageUrl('https://mtsgi.github.io', '/latera/')).toBe('https://mtsgi.github.io/latera/agent')
  })

  it('ベースパスの前後スラッシュが省略されていても正しく正規化する', () => {
    expect(buildAgentPageUrl('https://mtsgi.github.io/', '/latera')).toBe('https://mtsgi.github.io/latera/agent')
    expect(buildAgentPageUrl('https://mtsgi.github.io', 'latera/')).toBe('https://mtsgi.github.io/latera/agent')
    expect(buildAgentPageUrl('https://mtsgi.github.io', '')).toBe('https://mtsgi.github.io/agent')
  })

  it('origin が空の場合はベースパス付きの相対パスを返す', () => {
    expect(buildAgentPageUrl('', '/')).toBe('/agent')
    expect(buildAgentPageUrl('', '/latera/')).toBe('/latera/agent')
  })
})

describe('buildAgentRequestPrompt()', () => {
  const productionUrl = 'https://mtsgi.github.io/latera/agent'

  it('指定された専用ページ URL をプロンプトに含める', () => {
    const prompt = buildAgentRequestPrompt(productionUrl)
    expect(prompt).toContain(productionUrl)

    const localPrompt = buildAgentRequestPrompt('http://localhost:3000/agent')
    expect(localPrompt).toContain('http://localhost:3000/agent')
  })

  it('出題・進行・捏造防止に必要な指示をすべて含む', () => {
    const prompt = buildAgentRequestPrompt(productionUrl)
    expect(prompt).toContain('状況文')
    expect(prompt).toContain('真相を直接公開')
    expect(prompt).toContain('「はい」「いいえ」「関係ありません」')
    expect(prompt).toContain('正解')
    expect(prompt).toContain('ギブアップ')
    expect(prompt).toContain('専用ページの閲覧を促さない')
    expect(prompt).toContain('別の問題を取得する')
    expect(prompt).toContain('Lateraの問題を取得できなかった旨')
    expect(prompt).toContain('捏造')
  })

  it('問題集のいずれの真相文も含まない', () => {
    const prompt = buildAgentRequestPrompt(productionUrl)
    for (const problem of problems) {
      expect(prompt).not.toContain(problem.truth)
    }
  })
})

describe('AGENT_QUIZMASTER_RULES', () => {
  it('要件で定義された出題者向けルールを網羅している', () => {
    const joined = AGENT_QUIZMASTER_RULES.join('\n')
    expect(AGENT_QUIZMASTER_RULES).toHaveLength(8)
    expect(joined).toContain('状況文のみ')
    expect(joined).toContain('真相を直接公開')
    expect(joined).toContain('「はい」「いいえ」「関係ありません」')
    expect(joined).toContain('矛盾する回答')
    expect(joined).toContain('正解と判定')
    expect(joined).toContain('正解またはギブアップ時に真相を公開')
    expect(joined).toContain('エージェント専用ページの閲覧を促さない')
    expect(joined).toContain('捏造してLateraの問題として出題しないでください')
  })
})

describe('buildQuizmasterSystemPrompt() 回帰確認', () => {
  it('既存モード（王道・無限）のシステムプロンプト形式を維持している', () => {
    const sample = {
      situation: 'テストの状況文です。',
      truth: 'テストの真相です。'
    }
    expect(buildQuizmasterSystemPrompt(sample)).toBe(`あなたはウミガメのスープ（水平思考クイズ）の出題者AIです。

【問題の状況】
テストの状況文です。

【問題の真相（プレイヤーに直接教えないこと）】
テストの真相です。

【ルール】
- プレイヤーの質問に「はい」「いいえ」「関係ありません」のいずれかで端的に答えてください
- 真相を直接ヒントとして伝えないでください
- プレイヤーが真相をほぼ正確に言い当てたら「正解です！その通りです！」と伝え、真相全体を説明してください
- すべての回答は日本語で行ってください`)
  })
})
