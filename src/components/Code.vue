<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Copy, Check } from '@lucide/vue'
import { t } from '../i18n'
import { baseUrl, models } from '../mocks/catalog'
const props = defineProps<{ model?: string; agent?: string; chat?: boolean }>()
const langs = ['Python', 'JavaScript', 'TypeScript', 'cURL']
const lang = ref(0),
  html = ref(''),
  copied = ref(false)
const highlighter = import('shiki/core').then(async ({ createHighlighterCore }) =>
  createHighlighterCore({
    themes: [import('shiki/themes/github-dark.mjs')],
    langs: [
      import('shiki/langs/python.mjs'),
      import('shiki/langs/javascript.mjs'),
      import('shiki/langs/typescript.mjs'),
      import('shiki/langs/bash.mjs'),
    ],
    engine: (await import('shiki/engine/javascript')).createJavaScriptRegexEngine(),
  }),
)
const code = computed(() => {
  const model = props.model || models[0].id
  const input = t('介绍 BioCore', 'Explain BioCore')
  const path = props.chat ? 'chat/completions' : 'responses'
  const body = {
    model,
    ...(props.chat ? { messages: [{ role: 'user', content: input }] } : { input }),
    ...(props.agent ? { agent: props.agent } : {}),
  }
  const json = JSON.stringify(body, null, 2)
  if (lang.value === 0)
    return (
      'import os, requests\n\nresponse = requests.post(\n    "' +
      baseUrl +
      '/' +
      path +
      '",\n    headers={"Authorization": "Bearer " + os.environ["OH_KEY"]},\n    json=' +
      json.replaceAll('\n', '\n    ') +
      ',\n)\nprint(response.json())'
    )
  if (lang.value === 3)
    return (
      'curl ' +
      baseUrl +
      '/' +
      path +
      ' ' +
      String.fromCharCode(92) +
      '\n  -H "Authorization: Bearer $OH_KEY" ' +
      String.fromCharCode(92) +
      '\n  -H "Content-Type: application/json" ' +
      String.fromCharCode(92) +
      "\n  -d '" +
      json +
      "'"
    )
  return (
    'const key' +
    (lang.value === 2 ? ': string' : '') +
    ' = process.env.OH_KEY ?? ""\nconst response = await fetch("' +
    baseUrl +
    '/' +
    path +
    '", {\n  method: "POST",\n  headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },\n  body: JSON.stringify(' +
    json.replaceAll('\n', '\n  ') +
    ')\n})\nconsole.log(await response.json())'
  )
})
watch(
  code,
  async () => {
    const h = await highlighter
    html.value = h.codeToHtml(code.value, {
      lang: ['python', 'javascript', 'typescript', 'bash'][lang.value],
      theme: 'github-dark',
    })
  },
  { immediate: true },
)
async function copy() {
  await navigator.clipboard.writeText(code.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 1800)
}
</script>
<template>
  <div class="snippet">
    <div class="row">
      <button v-for="(l, i) in langs" :key="l" @click="lang = i" :class="{ active: lang === i }">
        {{ l }}</button><button class="icon ml-auto" :aria-label="t('复制', 'Copy')" @click="copy">
        <component :is="copied ? Check : Copy" />
      </button>
    </div>
    <div v-if="html" v-html="html"></div>
    <pre v-else>{{ code }}</pre>
  </div>
</template>
<style scoped>
.snippet {
  background: #24292e;
  color: #c6cbd2;
  border-radius: 10px;
  overflow: hidden;
}
.row {
  font-size: 13px;
  gap: 14px;
  padding: 6px 12px;
}
.icon {
  color: inherit;
}
.active {
  color: white;
  text-decoration: underline;
  text-underline-offset: 5px;
}
.snippet :deep(pre) {
  background: #24292e;
}
</style>
