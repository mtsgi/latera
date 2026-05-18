<script setup lang="ts">
useHead({ title: 'プライバシーポリシー | Latera' })
</script>

<template>
  <div class="privacy-page">
    <UPageHero
      title="プライバシーポリシー"
      description="最終更新日：2026年5月19日"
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
            <li>本サービスは、ブラウザによって提供される Prompt API（以下「Prompt API」といいます。）を使用したオンデバイス AI を採用しています。</li>
            <li>Prompt API によるすべての AI 処理は、利用者のデバイス上でのみ実行されます。利用者の入力内容や AI の応答は、運営者のサーバーに送信されません。</li>
            <li>運営者は、利用者の個人情報を収集・保存・利用しないことを基本方針とします。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第2条（収集する情報）</h2>
          <ol>
            <li>本サービスは、利用者を識別する個人情報（氏名、メールアドレス、住所、電話番号等）を収集しません。</li>
            <li>本サービスは、利用者アカウントの作成や認証機能を持たないため、ログイン情報等を収集しません。</li>
            <li>本サービスのゲーム内における利用者の入力テキストは、Prompt API を通じてデバイス上でのみ処理され、運営者のサーバーには送信・保存されません。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第3条（Prompt API・AI 機能について）</h2>
          <ol>
            <li>本サービスが使用する Prompt API は、ブラウザによって提供されるオンデバイス AI 機能です。</li>
            <li>Prompt API の利用に際し、AIモデルのダウンロードがデバイスに対して行われる場合があります。このダウンロードはブラウザが管理するものであり、運営者は関与しません。</li>
            <li>Prompt API の仕様・プライバシー取り扱いについては、ブラウザ提供元のプライバシーポリシーもあわせてご確認ください。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第4条（Cookie・ローカルストレージ）</h2>
          <ol>
            <li>本サービスは、サービス提供に必要な範囲で Cookie またはブラウザのローカルストレージを使用する場合があります。</li>
            <li>利用者はブラウザの設定により、Cookie の無効化やローカルストレージのデータ削除を行うことができます。ただし、一部の機能が正常に動作しなくなる場合があります。</li>
          </ol>
        </section>

        <section class="privacy-section">
          <h2>第5条（第三者への提供）</h2>
          <p>
            本サービスは利用者の個人情報を収集しないため、第三者への個人情報の提供は行いません。
            ただし、法令に基づく開示義務が生じた場合はこの限りではありません。
          </p>
        </section>

        <section class="privacy-section">
          <h2>第6条（本ポリシーの変更）</h2>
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
