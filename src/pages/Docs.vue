<script setup lang="ts">
import { computed, ref, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import MarkdownIt from 'markdown-it'
import { markdown, topics } from '../content/docs'
import { tr, t } from '../i18n'
import { models, agents } from '../mocks/catalog'
import { db, phase, draft, occupied, plan, remaining } from '../stores/account'
import { preview, infer, stop } from '../stores/engine'
import { bio } from '../mocks/runtime'
import Code from '../components/Code.vue'
const id = useRoute().params.id || ''
const topic = topics.find((x) => x[0] === id) ?? topics[0]
const md = new MarkdownIt({ html: false })
md.renderer.rules.heading_open = () => '<h2 id="usage">'
const chat = id === 'chat'
const sample = () =>
  JSON.stringify(
    {
      model: models[0].id,
      ...(chat ? { messages: [{ role: 'user', content: 'BioCore?' }] } : { input: 'BioCore?' }),
      reasoning_effort: 'medium',
      nutrition_budget: 1,
      attention_priority: 'task',
      external_tools: id === 'functions',
      stream: id === 'streaming',
      ...(id === 'sdk' ? { agent: 'Code' } : {}),
    },
    null,
    2,
  )
const body = ref(sample()),
  response = ref(''),
  running = ref(false)
const request = computed(() => {
  try {
    const b = JSON.parse(body.value)
    const effort = ['low', 'medium', 'high', 'extra_high'].indexOf(b.reasoning_effort ?? 'medium')
    const priority = ['task', 'interest', 'goal', 'recall'].indexOf(b.attention_priority ?? 'task')
    const max = b.max_output_tokens ?? 512
    const input = chat ? b.messages.at(-1).content : b.input
    if (
      typeof input !== 'string' ||
      !input.trim() ||
      !models.some((m) => m.id === b.model) ||
      effort < 0 ||
      priority < 0 ||
      !Number.isInteger(max) ||
      max < 1 ||
      max > 4096 ||
      (b.agent !== undefined && !agents.some((a) => a.name === b.agent)) ||
      (b.nutrition_budget !== undefined &&
        (!Number.isFinite(b.nutrition_budget) || b.nutrition_budget < 0)) ||
      [b.stream, b.external_tools].some((x) => x !== undefined && typeof x !== 'boolean') ||
      (chat &&
        (!Array.isArray(b.messages) ||
          b.messages.at(-1).role !== 'user' ||
          b.messages.some((m: { content: unknown }) => typeof m.content !== 'string')))
    )
      return null
    const settings = {
      ...db.settings,
      agent: b.agent || '',
      model: b.model,
      temperature: 0.7,
      system: chat
        ? b.messages
            .slice(0, -1)
            .map((m: { content: string }) => m.content)
            .join('\n')
        : '',
      effort,
      priority,
      max,
      tools: !!b.external_tools,
      stream: !!b.stream,
    }
    return { input, settings, budget: b.nutrition_budget, cost: preview(input, settings, true).stats.cost }
  } catch {
    return null
  }
})
async function run() {
  const r = request.value
  if (!r) {
    response.value = '400 INVALID_REQUEST'
    return
  }
  const biological_state = bio.value.state
  running.value = true
  response.value = ''
  try {
    const error = await infer(
      r.input,
      r.settings,
      (answer, usage) => {
        response.value =
          '200 OK\n' +
          JSON.stringify(
            {
              ...(chat
                ? { choices: [{ message: { role: 'assistant', content: answer } }] }
                : { output_text: answer }),
              usage,
              biological_state,
            },
            null,
            2,
          )
      },
      false,
      true,
      r.budget,
    )
    if (error) response.value = error
  } finally {
    running.value = false
  }
}
onBeforeUnmount(() => {
  if (running.value) stop()
})
function restoreSample() {
  body.value = sample()
  response.value = ''
}
</script>
<template>
  <div class="docs wrap">
    <aside class="stack">
      <h4>{{ t('开发者文档', 'Documentation') }}</h4>
      <RouterLink v-for="[slug, title] in topics" :key="slug" :to="slug ? '/docs/' + slug : '/docs'">{{
        tr(title)
      }}</RouterLink>
    </aside>
    <article class="stack">
      <small>OpenHuman API / v1</small>
      <h1>{{ tr(topic[1]) }}</h1>
      <div class="notice">
        {{
          t(
            '所有 API 均为模拟接口。代码用于展示，在线编辑器只在本地运行并消耗模拟额度。',
            'All APIs are simulated. Code is illustrative. The editor runs locally and uses mock quota.',
          )
        }}
      </div>
      <div class="prose stack" v-html="md.render(markdown(topic))"></div>
      <RouterLink class="underline" to="/console/keys">{{
        t('管理模拟密钥', 'Manage mock keys')
      }}</RouterLink>
      <h2 id="examples">{{ t('调用示例', 'Examples') }}</h2>
      <Code :chat="chat" :agent="id === 'sdk' ? 'Code' : undefined" />
      <h2 id="editor">{{ t('请求编辑器', 'Request editor') }}</h2>
      <div class="row spread">
        <code>POST /{{ chat ? 'chat/completions' : 'responses' }}</code
        ><button @click="restoreSample" :disabled="running">
          {{ t('重置', 'Reset') }}
        </button>
      </div>
      <textarea
        rows="11"
        class="mono"
        aria-label="JSON"
        v-model="body"
        spellcheck="false"
        :disabled="running"
      ></textarea>
      <div class="row spread">
        <small
          >{{ plan.name }} · {{ remaining }} {{ t('次剩余', 'remaining') }} ·
          {{ t('预估饭票', 'Estimated tickets') }} {{ request?.cost ?? '—' }}</small
        >
        <button class="btn primary" v-if="running" @click="stop">{{ t('停止', 'Stop') }}</button><button
          v-else
          class="btn primary"
          @click="run"
          :disabled="occupied"
        >
          {{ t('运行请求', 'Run request') }}
        </button>
      </div>
      <pre role="status" v-if="running || response">{{ running ? tr(phase) + '\n' + draft : response }}</pre>
    </article>
    <aside class="stack right">
      <h4>{{ t('本页目录', 'On this page') }}</h4>
      <RouterLink
        v-for="[hash, title] of [
          ['usage', '使用说明|Usage'],
          ['examples', '调用示例|Examples'],
          ['editor', '请求编辑器|Request editor'],
        ]"
        :key="hash"
        :to="'#' + hash"
        :class="{ selected: $route.hash === '#' + hash }"
        >{{ tr(title) }}</RouterLink
      >
    </aside>
  </div>
</template>
<style scoped>
.docs {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr) 145px;
  gap: 4vw;
  padding-block: 44px 110px;
}
aside {
  position: sticky;
  top: calc(var(--header) + 22px);
  align-self: start;
  gap: 6px;
  font-size: 0.94rem;
  color: var(--muted);
  max-height: calc(100dvh - var(--header) - 45px);
  overflow: auto;
}
aside a {
  padding: 6px 10px;
  border-radius: 6px;
}
aside h4 {
  margin: 0 10px 12px;
  color: var(--ink);
}
aside:not(.right) .router-link-exact-active {
  background: var(--soft);
  color: var(--ink);
}
h1 {
  font-size: 2.65rem;
}
article :deep(h2) {
  margin-top: 20px;
  font-size: 1.5rem;
}
article :deep(li) {
  list-style: disc;
  margin: 6px 20px;
}
.mono {
  font-size: 14px;
}
pre {
  white-space: pre-wrap;
}
@media (max-width: 1000px) {
  .docs {
    grid-template-columns: 180px minmax(0, 1fr);
  }
  .right {
    display: none;
  }
}
@media (max-width: 730px) {
  .docs {
    display: block;
    padding-top: 12px;
  }
  aside.stack:not(.right) {
    position: static;
    flex-direction: row;
    overflow: auto;
    margin-bottom: 24px;
  }
  aside a {
    white-space: nowrap;
    flex: none;
  }
  aside h4 {
    display: none;
  }
  h1 {
    font-size: 2rem;
  }
}
</style>
