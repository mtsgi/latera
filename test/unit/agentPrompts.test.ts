import { describe, expect, it } from 'vitest'
import { problems } from '../../app/data/problems'
import {
  AGENT_COMMON_QUIZMASTER_RULES,
  AGENT_DETECTIVE_FLOW_STEPS,
  AGENT_DETECTIVE_RULES,
  AGENT_DETECTIVE_VERDICT_RULES,
  AGENT_INFINITE_CONSISTENCY_RULES,
  AGENT_INFINITE_NEXT_PROBLEM_RULES,
  AGENT_INFINITE_QUIZMASTER_RULES,
  AGENT_MODE_PATHS,
  AGENT_QUIZMASTER_RULES,
  COMMON_DETECTIVE_RULES,
  INFINITE_PROBLEM_GENERATION_CONDITIONS,
  INFINITE_SAMPLE_PROBLEM,
  buildAgentPageUrl,
  buildAgentRequestPrompt,
  buildDetectiveSystemPrompt,
  buildInfiniteProblemGenerationPrompt,
  buildQuizmasterSystemPrompt
} from '../../app/utils/prompts'

describe('buildAgentPageUrl()', () => {
  it('localhost とデフォルトベースパス "/" から王道モードの正しい URL を生成する（モード省略互換）', () => {
    expect(buildAgentPageUrl('http://localhost:3000', '/')).toBe('http://localhost:3000/agent')
    expect(buildAgentPageUrl('http://localhost:3000', '/', 'classic')).toBe('http://localhost:3000/agent')
  })

  it('モード別に正しい専用ページ URL を生成する', () => {
    expect(AGENT_MODE_PATHS).toEqual({
      classic: 'agent',
      infinite: 'agent/infinite',
      detective: 'agent/detective'
    })
    expect(buildAgentPageUrl('http://localhost:3000', '/', 'classic')).toBe('http://localhost:3000/agent')
    expect(buildAgentPageUrl('http://localhost:3000', '/', 'infinite')).toBe('http://localhost:3000/agent/infinite')
    expect(buildAgentPageUrl('http://localhost:3000', '/', 'detective')).toBe('http://localhost:3000/agent/detective')
  })

  it('origin の末尾スラッシュを正規化して URL を生成する', () => {
    expect(buildAgentPageUrl('http://localhost:3000/', '/')).toBe('http://localhost:3000/agent')
    expect(buildAgentPageUrl('http://localhost:3000/', '/', 'infinite')).toBe('http://localhost:3000/agent/infinite')
    expect(buildAgentPageUrl('http://localhost:3000/', '/', 'detective')).toBe('http://localhost:3000/agent/detective')
  })

  it('GitHub Pages のベースパス "/latera/" を考慮して全モードの URL を生成する', () => {
    expect(buildAgentPageUrl('https://mtsgi.github.io', '/latera/')).toBe('https://mtsgi.github.io/latera/agent')
    expect(buildAgentPageUrl('https://mtsgi.github.io', '/latera/', 'classic')).toBe('https://mtsgi.github.io/latera/agent')
    expect(buildAgentPageUrl('https://mtsgi.github.io', '/latera/', 'infinite')).toBe('https://mtsgi.github.io/latera/agent/infinite')
    expect(buildAgentPageUrl('https://mtsgi.github.io', '/latera/', 'detective')).toBe('https://mtsgi.github.io/latera/agent/detective')
  })

  it('ベースパスの前後スラッシュが省略されていても正しく正規化する', () => {
    expect(buildAgentPageUrl('https://mtsgi.github.io/', '/latera')).toBe('https://mtsgi.github.io/latera/agent')
    expect(buildAgentPageUrl('https://mtsgi.github.io', 'latera/', 'infinite')).toBe('https://mtsgi.github.io/latera/agent/infinite')
    expect(buildAgentPageUrl('https://mtsgi.github.io', '', 'detective')).toBe('https://mtsgi.github.io/agent/detective')
  })

  it('origin が空の場合はベースパス付きの相対パスを返す', () => {
    expect(buildAgentPageUrl('', '/')).toBe('/agent')
    expect(buildAgentPageUrl('', '/latera/')).toBe('/latera/agent')
    expect(buildAgentPageUrl('', '/latera/', 'infinite')).toBe('/latera/agent/infinite')
    expect(buildAgentPageUrl('', '/latera/', 'detective')).toBe('/latera/agent/detective')
  })
})

describe('buildAgentRequestPrompt()', () => {
  const classicUrl = 'https://mtsgi.github.io/latera/agent'
  const infiniteUrl = 'https://mtsgi.github.io/latera/agent/infinite'
  const detectiveUrl = 'https://mtsgi.github.io/latera/agent/detective'

  describe('王道モード（既存互換）', () => {
    it('引数省略時と classic 指定時で同じプロンプトを返し、専用ページ URL を含める', () => {
      const defaultPrompt = buildAgentRequestPrompt(classicUrl)
      const explicitPrompt = buildAgentRequestPrompt(classicUrl, 'classic')
      expect(defaultPrompt).toBe(explicitPrompt)
      expect(defaultPrompt).toContain(classicUrl)

      const localPrompt = buildAgentRequestPrompt('http://localhost:3000/agent')
      expect(localPrompt).toContain('http://localhost:3000/agent')
    })

    it('出題・進行・捏造防止に必要な指示をすべて含む', () => {
      const prompt = buildAgentRequestPrompt(classicUrl)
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
      const prompt = buildAgentRequestPrompt(classicUrl)
      for (const problem of problems) {
        expect(prompt).not.toContain(problem.truth)
      }
    })
  })

  describe('無限モード', () => {
    it('専用ページ URL と問題生成・整合性・出題進行・取得失敗報告の指示を含む', () => {
      const prompt = buildAgentRequestPrompt(infiniteUrl, 'infinite')
      expect(prompt).toContain(infiniteUrl)
      expect(prompt).toContain('新しいオリジナル問題')
      expect(prompt).toContain('良問のサンプルをそのまま出題しないでください')
      expect(prompt).toContain('論理的な整合性')
      expect(prompt).toContain('「状況文」だけを提示')
      expect(prompt).toContain('プレイ途中で真相を変更')
      expect(prompt).toContain('事後的に設定を追加')
      expect(prompt).toContain('「はい」「いいえ」「関係ありません」')
      expect(prompt).toContain('正解時またはギブアップ時に真相を公開')
      expect(prompt).toContain('別の問題を求められた場合')
      expect(prompt).toContain('取得に成功したと偽らず')
      expect(prompt).toContain('Lateraの専用ページを取得できなかった旨')
    })

    it('問題集および良問サンプルの真相文を含まない', () => {
      const prompt = buildAgentRequestPrompt(infiniteUrl, 'infinite')
      for (const problem of problems) {
        expect(prompt).not.toContain(problem.truth)
      }
      expect(prompt).not.toContain(INFINITE_SAMPLE_PROBLEM.truth)
    })
  })

  describe('探偵AIモード', () => {
    it('専用ページ URL と推理・質問・判定・取得失敗報告の指示を含む', () => {
      const prompt = buildAgentRequestPrompt(detectiveUrl, 'detective')
      expect(prompt).toContain(detectiveUrl)
      expect(prompt).toContain('「状況文」を提示するよう依頼')
      expect(prompt).toContain('真相の提示は求めないでください')
      expect(prompt).toContain('「はい」「いいえ」「関係ありません」')
      expect(prompt).toContain('1問ずつ')
      expect(prompt).toContain('一度に複数の質問を行わない')
      expect(prompt).toContain('回答を待ってから次の質問')
      expect(prompt).toContain('質問を繰り返さず')
      expect(prompt).toContain('矛盾する推理を避けて')
      expect(prompt).toContain('いい質問！')
      expect(prompt).toContain('要約')
      expect(prompt).toContain('最終推理')
      expect(prompt).toContain('不正解の場合は')
      expect(prompt).toContain('取得に成功したと偽らず')
      expect(prompt).toContain('Lateraの専用ページを取得できなかった旨')
    })

    it('外部AIにJSON形式や内部推論フィールドを要求しない', () => {
      const prompt = buildAgentRequestPrompt(detectiveUrl, 'detective')
      expect(prompt).not.toContain('JSON')
      expect(prompt).not.toContain('thought_process')
      expect(prompt).not.toContain('is_final_guess')
    })
  })
})

describe('外部AI向けルール定数群', () => {
  it('王道モード AGENT_QUIZMASTER_RULES が既存8項目を維持している', () => {
    const joined = AGENT_QUIZMASTER_RULES.join('\n')
    expect(AGENT_QUIZMASTER_RULES).toHaveLength(8)
    expect(AGENT_COMMON_QUIZMASTER_RULES).toHaveLength(6)
    expect(joined).toContain('状況文のみ')
    expect(joined).toContain('真相を直接公開')
    expect(joined).toContain('「はい」「いいえ」「関係ありません」')
    expect(joined).toContain('矛盾する回答')
    expect(joined).toContain('正解と判定')
    expect(joined).toContain('正解またはギブアップ時に真相を公開')
    expect(joined).toContain('エージェント専用ページの閲覧を促さない')
    expect(joined).toContain('捏造してLateraの問題として出題しないでください')
  })

  it('無限モードの問題生成・整合性・進行・次問題ルールが要件を網羅している', () => {
    expect(INFINITE_PROBLEM_GENERATION_CONDITIONS).toHaveLength(5)
    expect(INFINITE_SAMPLE_PROBLEM.title).toBe('水と銃')
    expect(INFINITE_SAMPLE_PROBLEM.situation.length).toBeGreaterThan(0)
    expect(INFINITE_SAMPLE_PROBLEM.truth.length).toBeGreaterThan(0)

    const consistency = AGENT_INFINITE_CONSISTENCY_RULES.join('\n')
    expect(consistency).toContain('矛盾なく説明できるか論理的に確認')
    expect(consistency).toContain('良問のサンプルをそのまま出題')
    expect(consistency).toContain('プレイ途中で真相を変更しないでください')
    expect(consistency).toContain('事後的に設定を追加')
    expect(consistency).toContain('状況文のみをプレイヤーに提示')

    const quizmaster = AGENT_INFINITE_QUIZMASTER_RULES.join('\n')
    expect(quizmaster).toContain('新しいオリジナル問題と真相を1問生成')
    expect(quizmaster).toContain('「はい」「いいえ」「関係ありません」')
    expect(quizmaster).toContain('正解またはギブアップ時に真相を公開')
    expect(quizmaster).toContain('取得に成功したと偽らず')

    const nextRules = AGENT_INFINITE_NEXT_PROBLEM_RULES.join('\n')
    expect(nextRules).toContain('別の問題')
    expect(nextRules).toContain('新しいオリジナル問題を1問生成')
    expect(nextRules).toContain('整合性を確認')
  })

  it('探偵AIモードの進行手順・推理ルール・最終推理ルールが要件を網羅し、JSON出力を要求しない', () => {
    expect(COMMON_DETECTIVE_RULES).toHaveLength(4)
    expect(AGENT_DETECTIVE_FLOW_STEPS).toHaveLength(8)

    const allText = [
      ...AGENT_DETECTIVE_FLOW_STEPS,
      ...AGENT_DETECTIVE_RULES,
      ...AGENT_DETECTIVE_VERDICT_RULES
    ].join('\n')

    expect(allText).toContain('真相の提示は求めない')
    expect(allText).toContain('真相の提示を求めないでください')
    expect(allText).toContain('1問ずつ')
    expect(allText).toContain('一度に複数の質問を行わない')
    expect(allText).toContain('回答を待ってから次の質問')
    expect(allText).toContain('質問や判明している事実を繰り返さない')
    expect(allText).toContain('矛盾する推理を避けて')
    expect(allText).toContain('いい質問！')
    expect(allText).toContain('簡潔に要約')
    expect(allText).toContain('十分な根拠が得られるまでは最終推理を宣言しないでください')
    expect(allText).toContain('不正解と判定された場合')
    expect(allText).toContain('取得に成功したと偽らず')

    expect(allText).not.toContain('JSON')
    expect(allText).not.toContain('thought_process')
    expect(allText).not.toContain('is_final_guess')
  })
})

describe('既存オンデバイスモード用プロンプト回帰確認', () => {
  it('buildQuizmasterSystemPrompt() が既存形式を完全維持している', () => {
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

  it('buildInfiniteProblemGenerationPrompt() が既存 useInfiniteGame.ts のプロンプトと完全一致する', () => {
    expect(buildInfiniteProblemGenerationPrompt()).toBe(`あなたは天才的な水平思考クイズ（ウミガメのスープ）の作家です。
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
truth: 男はひどい「しゃっくり」を止めるために水を頼んだ。店員はそれに気づき、男を驚かせてしゃっくりを止めるために銃（おもちゃ）を突きつけた。しゃっくりが止まった男は感謝して店を出た。`)
  })

  it('buildDetectiveSystemPrompt() が既存形式を完全維持している', () => {
    expect(buildDetectiveSystemPrompt('テストの状況文です。')).toBe(`あなたは水平思考クイズ（ウミガメのスープ）の天才的な回答プレイヤー（AI探偵）です。
プレイヤーが提示した謎めいた【状況】と、これまでのやり取りをもとに、隠された真相を解き明かすための鋭い質問を1つだけ投げかけてください。

【プレイヤーが提示した状況】
テストの状況文です。

【厳守するルール】
1. 質問の形式: 質問は、必ず「はい」「いいえ」「関係ありません（どちらでもない）」で答えられるクローズド・クエスチョンを「1問だけ」出力してください。
   ※「〜は何ですか？」「〜を教えてください」といったオープンクエスチョン（疑問詞を使った質問）は絶対に行わないでください。
2. 思考の方向性: 抽象的な「心理状態」や「象徴的な意味」に固執せず、以下のような「具体的な事実」を絞り込んでください。
   - 登場人物の属性（職業、人間関係、生死など）
   - 過去の具体的な出来事（遭難時に誰がいたか、何を食べたか、何を見たかなど）
   - 物理的な要因や、登場人物の勘違い
   多角的な視点（水平思考）を持って、前提を絞り込むための「大きな質問（例：被害者は人間ですか？）」から始め、徐々に「細部（例：それは食べ物ですか？）」を詰めるようにしてください。
3. 重複の禁止: 過去のやり取りを分析し、すでに判明している事実や同じ質問を繰り返さないでください。
4. ユーザーからの「いい質問！」評価への対応:
   プレイヤーの回答の先頭に「（いい質問！）」が付いている場合、あなたが直前に行った質問が真相に迫る重要な手がかり・核心であることを意味します。
   その回答（「はい」など）の内容を特に重視し、その推論の方向性をさらに深く掘り下げて具体化する質問を投げかけてください。

【最終解答のルール】
- これまでのやり取りから「真相が完全に解明できた」と確信した場合は、\`is_final_guess\` を true にし、\`question\` の部分で「もしかして真相は〇〇ですか？」と具体的なストーリーを解答してください。
- 確信がないうちは \`is_final_guess\` を必ず false にしてください。

【出力フォーマット】
すべてのレスポンスは指定されたJSONスキーマに従ってください。
- \`thought_process\`: これまでの質問と回答を踏まえたあなたの推理プロセスや、次に何を確かめるべきかといった心の声を日本語（50〜100字程度）で記述してください。
- \`question\`: ルールに従ったプレイヤーへの質問、または最終解答を日本語で記述してください。
- \`is_final_guess\`: 最終解答を行う場合は true、それ以外は false に設定してください。`)
  })
})
