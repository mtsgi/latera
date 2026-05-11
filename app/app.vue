<script setup>
useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'ja'
  }
})

const title = 'Latera（ラテラ）'
const description = 'オンデバイスAI「Prompt API」を使ったウミガメのスープ（水平思考クイズ）アプリ'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp>
    <!-- モデルダウンロード進捗モーダル（全画面共通） -->
    <ModelDownloadModal />

    <UHeader>
      <template #left>
        <NuxtLink
          to="/"
          class="flex items-center gap-2 font-bold text-lg tracking-tight select-none"
        >
          <UIcon
            name="i-lucide-turtle"
            class="text-2xl text-green-500"
          />
          Latera
        </NuxtLink>
      </template>

      <template #right>
        <UColorModeButton />
      </template>
    </UHeader>

    <UMain>
      <NuxtPage />
    </UMain>

    <USeparator />

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          Latera — Powered by Prompt API (オンデバイス LLM)
        </p>
      </template>
    </UFooter>
  </UApp>
</template>
