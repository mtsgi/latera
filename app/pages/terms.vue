<script setup lang="ts">
useHead({ title: '利用規約 | Latera' })
</script>

<template>
  <div class="terms-page">
    <UPageHero
      title="利用規約"
      description="最終更新日：2026年12月13日"
    />

    <UPageSection>
      <div class="terms-content">
        <p class="terms-intro">
          この利用規約（以下「本規約」といいます。）は、Latera（以下「本サービス」といいます。）の利用条件を定めるものです。
          本サービスをご利用いただくことで、本規約に同意したものとみなされます。
        </p>

        <section class="terms-section">
          <h2>第1条（本規約について）</h2>
          <ol>
            <li>本規約は、本サービスの利用に関する一切の関係に適用されます。</li>
            <li>本サービスは、生成AIを利用した対話型推理ゲームサービスです。</li>
            <li>
              本サービスでは、本規約のほか、注意事項、<NuxtLink
                to="/privacy"
                class="text-primary hover:underline"
              >プライバシーポリシー</NuxtLink>等（以下「個別ルール」といいます。）を定める場合があります。これらは本規約の一部として扱われます。
            </li>
            <li>本規約と個別ルールの内容が異なる場合は、個別ルールが優先されます。</li>
          </ol>
        </section>

        <section class="terms-section">
          <h2>第2条（利用環境）</h2>
          <ol>
            <li>本サービスの一部機能（王道モード・無限モード・探偵AIモード）は、Prompt API に対応するブラウザ、OS、端末、ハードウェア環境でのみ利用できる場合があります。</li>
            <li>オンデバイスAI機能の利用時には、AIモデルの初期化やダウンロード等が行われる場合があります。</li>
            <li>エージェントモードは Prompt API を必要としませんが、Webページの閲覧・ブラウザ操作に対応した外部AIサービス（ChatGPT、Muse 等）を利用者ご自身でご用意いただく必要があります。</li>
            <li>本サービスの利用に必要な通信環境、端末環境および外部サービスの利用環境は、利用者ご自身でご用意いただくものとします。</li>
            <li>利用環境や通信状況、端末性能、外部AIサービスの仕様・プランなどにより、本サービスの全部または一部が正常に動作しない場合があります。</li>
          </ol>
        </section>

        <section class="terms-section">
          <h2>第3条（AI機能・外部AIサービスについて）</h2>
          <ol>
            <li>本サービスには、ブラウザ内蔵のオンデバイスAI（Prompt API）を利用する機能と、利用者が選択する外部AIサービスへ問題を提供するエージェントモードが含まれています。</li>
            <li>生成AIには非決定的な性質があり、同じ入力を行った場合でも、毎回同じ結果や回答になるとは限りません。</li>
            <li>AIによる出力には、不正確な内容、事実と異なる情報、不適切な表現、矛盾した内容などが含まれる場合があります。</li>
            <li>本サービスにおける問題生成、回答判定、ヒント提示、推理、会話などのAI機能および外部AIサービスによる出題・進行についても、誤りや不整合、意図しない挙動、問題の取得失敗が発生する場合があります。</li>
            <li>運営者は、AIおよび外部AIサービスによる出力内容の正確性、完全性、一貫性、再現性、有用性、特定目的への適合性等について保証するものではありません。</li>
            <li>AI機能の挙動や性能、利用可否は、利用環境、ブラウザ実装、AIモデル、外部AIサービスの仕様・プラン等の影響により、予告なく変更される場合があります。</li>
            <li>エージェントモードで利用する外部AIサービスとの契約、利用条件およびデータの取り扱いについては、当該外部AIサービスの利用規約・プライバシーポリシーが適用されます。</li>
          </ol>
        </section>

        <section class="terms-section">
          <h2>第4条（禁止事項）</h2>
          <p>利用者は、本サービスの利用にあたり、以下の行為を行ってはいけません。</p>
          <ol>
            <li>法令または公序良俗に違反する行為</li>
            <li>犯罪行為、または犯罪につながる行為</li>
            <li>本サービスの運営を妨害する行為</li>
            <li>本サービスや関連システムへの不正アクセス、改変、過度な負荷を与える行為</li>
            <li>本サービスの脆弱性を探索または悪用する行為</li>
            <li>自動化ツールやボット等を利用して過度なアクセスを行う行為（ただし、エージェントモードの本来の遊び方に従い、過度な負荷を与えない範囲で外部AIエージェントから専用ページへアクセスする行為を除きます。）</li>
            <li>他の利用者または第三者に迷惑、不利益または損害を与える行為</li>
            <li>その他、運営者が不適切と判断する行為</li>
          </ol>
        </section>

        <section class="terms-section">
          <h2>第5条（知的財産権）</h2>
          <ol>
            <li>本サービスに含まれるプログラム、文章、デザイン、問題データなどに関する知的財産権は、運営者または正当な権利者に帰属します。</li>
            <li>運営者または権利者の許可なく、本サービス内の情報を複製、転載、配布、改変等することはできません。</li>
          </ol>
        </section>

        <section class="terms-section">
          <h2>第6条（免責事項）</h2>
          <ol>
            <li>運営者は、本サービスについて、安全性、信頼性、正確性、完全性、継続性、特定目的への適合性等を保証するものではありません。</li>
            <li>AIまたは外部AIサービスによる誤回答、誤判定、不整合、不適切な出力、専用ページの取得失敗、ゲーム進行上の問題等によって利用者に生じた損害について、運営者は責任を負いません。</li>
            <li>ブラウザ、OS、端末、ハードウェア、通信環境、AI実装、外部AIサービス、外部API等の外部要因に起因する不具合や動作不良について、運営者は責任を負いません。</li>
            <li>本サービスの中断、停止、変更、終了、データ消失等によって生じた損害について、運営者は責任を負いません。</li>
            <li>本サービスにおけるAI出力は娯楽目的で提供されるものであり、専門的な助言や判断を提供するものではありません。</li>
            <li>法令上認められる範囲で、運営者は利用者に生じた損害について責任を負わないものとします。</li>
          </ol>
        </section>

        <section class="terms-section">
          <h2>第7条（利用停止）</h2>
          <p>
            運営者は、利用者が本規約に違反した場合、または本サービスの運営上問題があると判断した場合、事前の通知なく、本サービスの全部または一部の利用を停止できるものとします。
          </p>
        </section>

        <section class="terms-section">
          <h2>第8条（本規約の変更）</h2>
          <ol>
            <li>運営者は、必要に応じて本規約を変更することがあります。</li>
            <li>変更後も本サービスを利用した場合、変更後の規約に同意したものとみなされます。</li>
          </ol>
        </section>
      </div>
    </UPageSection>
  </div>
</template>

<style scoped lang="scss">
.terms-page {
  min-height: calc(100dvh - 64px);
}

.terms-content {
  max-width: 48rem;
  margin: 0 auto;
}

.terms-intro {
  color: var(--ui-text-muted);
  line-height: 1.8;
  margin-bottom: 2rem;
}

.terms-section {
  margin-bottom: 2.5rem;

  h2 {
    font-size: 1.125rem;
    font-weight: 700;
    margin-bottom: 0.75rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--ui-border);
  }

  p {
    color: var(--ui-text-muted);
    line-height: 1.8;
    margin-bottom: 0.75rem;
  }

  ol {
    list-style-type: decimal;
    padding-left: 1.5rem;

    li {
      color: var(--ui-text-muted);
      line-height: 1.8;
      margin-bottom: 0.375rem;
    }
  }
}
</style>
