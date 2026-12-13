<script setup lang="ts">
useHead({ title: 'プライバシーポリシー | Latera' })
</script>

<template>
  <div class="privacy-page">
    <UPageHero
      title="プライバシーポリシー"
      description="最終更新日：2026年12月13日"
    />

    <UPageSection>
      <div class="privacy-content">
        <p class="privacy-intro">
          Latera（以下「本サービス」といいます。）は、利用者のプライバシーを尊重し、個人情報の保護に努めます。
          本プライバシーポリシーは、本サービスにおける情報の取り扱いについて説明するものです。
        </p>

        <section class="privacy-section">
          <h2>第1条（基本方針）</h2>
          <ol>
            <li>本サービスの王道モード・無限モード・探偵AIモードでは、ブラウザによって提供される Prompt API（以下「Prompt API」といいます。）を使用したオンデバイスAIを採用しています。</li>
            <li>これらのオンデバイスAIモードにおけるAI処理は、利用者のデバイス上でのみ実行され、利用者の入力内容やAIの応答は運営者のサーバーに送信されません。</li>
            <li>一方、エージェントモードでは、本サービスは問題の提供元として機能し、実際の対話・出題は利用者が選択する外部AIサービス（ChatGPT、Muse 等）上で実行されます。</li>
            <li>運営者は、いずれのモードにおいても、利用者の個人情報を収集・保存・利用しないことを基本方針とします。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第2条（収集する情報）</h2>
          <ol>
            <li>本サービスは、利用者を識別する個人情報（氏名、メールアドレス、住所、電話番号等）を収集しません。</li>
            <li>本サービスは、利用者アカウントの作成や認証機能を持たないため、ログイン情報等を収集しません。</li>
            <li>オンデバイスAIモードにおける利用者の入力テキストは、Prompt API を通じてデバイス上でのみ処理され、運営者のサーバーには送信・保存されません。</li>
            <li>エージェントモードにおいても、利用者と外部AIサービスとの会話内容は本サービスの運営者サーバーには送信・保存されません。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第3条（Prompt API・オンデバイスAI機能について）</h2>
          <ol>
            <li>本サービスの既存3モード（王道・無限・探偵AI）が使用する Prompt API は、ブラウザによって提供されるオンデバイスAI機能です。</li>
            <li>Prompt API の利用に際し、AIモデルのダウンロードがデバイスに対して行われる場合があります。このダウンロードはブラウザが管理するものであり、運営者は関与しません。</li>
            <li>Prompt API の仕様・プライバシー取り扱いについては、ブラウザ提供元のプライバシーポリシーもあわせてご確認ください。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第4条（エージェントモード・外部AIサービスの利用について）</h2>
          <ol>
            <li>エージェントモードは、利用者がご自身で利用する外部AIサービス（ChatGPT、Muse 等）に対して本サービスの問題URLを含むプロンプトを渡し、外部AIサービスのチャット内でゲームを進行するモードです。</li>
            <li>外部AIサービスに入力・送信されたプロンプト、会話内容および取得された問題データの保存・利用・プライバシー上の取り扱いは、当該外部AIサービスの提供元が定めるプライバシーポリシーおよび利用規約に従います。</li>
            <li>本サービスは外部AIサービスとのAPI連携やデータ同期を行っておらず、外部AIサービス上でのデータ管理については関与しません。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第5条（Cookie・ローカルストレージ）</h2>
          <ol>
            <li>本サービスは、サービス提供に必要な範囲で Cookie またはブラウザのローカルストレージを使用する場合があります。</li>
            <li>利用者はブラウザの設定により、Cookie の無効化やローカルストレージのデータ削除を行うことができます。ただし、一部の機能が正常に動作しなくなる場合があります。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第6条（第三者への提供）</h2>
          <p>
            本サービスは利用者の個人情報を収集しないため、第三者への個人情報の提供は行いません。
            ただし、法令に基づく開示義務が生じた場合はこの限りではありません。
          </p>
        </section>

        <section class="privacy-section">
          <h2>第7条（本ポリシーの変更）</h2>
          <ol>
            <li>運営者は、必要に応じて本ポリシーを変更することがあります。</li>
            <li>変更後も本サービスを利用した場合、変更後のポリシーに同意したものとみなされます。</li>
          </ol>
        </section>
      </div>
    </UPageSection>
  </div>
</template>

<style scoped lang="scss">
.privacy-page {
  min-height: calc(100dvh - 64px);
}

.privacy-content {
  max-width: 48rem;
  margin: 0 auto;
}

.privacy-intro {
  color: var(--ui-text-muted);
  line-height: 1.8;
  margin-bottom: 2rem;
}

.privacy-section {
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
