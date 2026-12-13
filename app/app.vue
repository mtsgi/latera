<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()
const faviconHref = `${runtimeConfig.app.baseURL}favicon.ico`

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: faviconHref }
  ],
  htmlAttrs: {
    lang: 'ja'
  }
})

const title = 'Latera（ラテラ）'
const description = 'オンデバイスAI「Prompt API」や外部AIエージェントと楽しめるウミガメのスープ（水平思考クイズ）アプリ'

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
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
