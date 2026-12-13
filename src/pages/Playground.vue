<script setup lang="ts">
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import {
  PanelLeft,
  SlidersHorizontal,
  Plus,
  ArrowUp,
  Square,
  RotateCcw,
  Trash2,
  History,
  BrainCircuit,
} from '@lucide/vue'
import {
  db,
  plan,
  remaining,
  chat,
  model,
  addChat,
  contextSize,
  busy,
  remote,
  draft,
  phase,
  occupied,
} from '../stores/account'
import { agents, models, priorities, effortNames } from '../mocks/catalog'
import { infer, stop, preview } from '../stores/engine'
import { bio } from '../mocks/runtime'
import { tr, t, tickets } from '../i18n'
const route = useRoute()
const s = computed(() => db.settings)
watch(
  () => route.query,
  (q) => {
    if (models.some((m) => m.id === q.model)) {
      s.value.model = String(q.model)
      s.value.agent = ''
    }
    if (agents.some((a) => a.name === q.agent)) s.value.agent = String(q.agent)
  },
  { immediate: true },
)
watch(
  model,
  (m) => {
    if (!m.tools) s.value.tools = false
  },
  { immediate: true },
)
const narrow = matchMedia('(max-width: 960px)')
const left = ref(!narrow.matches),
  right = ref(!narrow.matches)
const text = ref(''),
  error = ref(''),
  pending = ref(''),
  list = ref<HTMLElement>()
const sample = computed(() => tr((agents.find((a) => a.name === s.value.agent) ?? agents[3]).input))
const quote = computed(() => preview(text.value || sample.value).stats)
function toggle(side: 'left' | 'right') {
  if (side === 'left') {
    left.value = !left.value
    if (narrow.matches) right.value = false
  } else {
    right.value = !right.value
    if (narrow.matches) left.value = false
  }
}
function switchTo(id?: string) {
  if (id) db.active = id
  else addChat()
  error.value = text.value = ''
  if (narrow.matches) left.value = false
}
async function send(replay = false, regenerate = false) {
  const input = replay ? sample.value : regenerate ? chat.value.turns.at(-1)?.input : text.value.trim()
  if (!input || occupied.value) return
  pending.value = input
  error.value = ''
  const id = db.active
  try {
    error.value = await infer(
      input,
      s.value,
      (answer, usage) => {
        const c = db.chats.find((c) => c.id === id)
        if (!c) return
        if (regenerate) c.turns.pop()
        c.turns.push({ input, answer, usage, replay })
        if (!replay && !regenerate) text.value = ''
      },
      replay,
    )
  } finally {
    pending.value = ''
  }
}
watch(
  [draft, pending, chat],
  async () => {
    await nextTick()
    list.value?.scrollTo(0, chat.value.turns.length || pending.value ? list.value.scrollHeight : 0)
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  if (pending.value) stop()
})
function enter(e: KeyboardEvent) {
  if (!e.shiftKey && !e.isComposing) {
    e.preventDefault()
    send()
  }
}
</script>
<template>
  <div class="work" @keydown.esc="narrow.matches && (left = right = false)">
    <div class="toolbar row spread">
      <button
        class="icon"
        :aria-expanded="left"
        :aria-label="t('会话历史', 'History')"
        @click="toggle('left')"
      >
        <PanelLeft />
      </button>
      <select aria-label="Model" v-model="s.model" :disabled="occupied">
        <option v-for="m in models" :key="m.id" :value="m.id">{{ m.name }}</option>
      </select>
      <small class="desk"
        >{{ plan.name }}　{{ remaining }} / {{ plan.daily }} {{ t('剩余请求', 'requests left') }}　{{
          db.balance
        }}
        {{ tickets() }}</small
      >
      <button
        class="icon"
        :aria-expanded="right"
        :aria-label="t('模型参数', 'Parameters')"
        @click="toggle('right')"
      >
        <SlidersHorizontal />
      </button>
    </div>
    <div class="workspace">
      <aside v-if="left" class="stack history">
        <button class="btn" @click="switchTo()" :disabled="occupied">
          <Plus />{{ t('新建会话', 'New chat') }}
        </button>
        <small>{{ t('本地历史', 'Local history') }}</small>
        <button
          v-for="c in db.chats"
          :key="c.id"
          class="truncate text-left p-2 rounded"
          :aria-pressed="db.active === c.id"
          :disabled="occupied"
          @click="switchTo(c.id)"
        >
          {{ c.turns[0]?.input || t('新会话', 'New chat') }}
        </button>
        <RouterLink to="/console" class="mt-auto">{{ t('返回控制台', 'Back to console') }}</RouterLink>
      </aside>
      <section class="chat stack" @click="narrow.matches && (left = right = false)">
        <div ref="list" class="thread stack">
          <div v-if="!chat.turns.length && !pending" class="empty stack items-center text-center">
            <BrainCircuit class="text-4xl error" />
            <h1 class="text-3xl">{{ s.agent ? 'Human ' + s.agent : 'Playground' }}</h1>
            <p>{{ t('在本地模拟推理，试试这些任务。', 'Explore local inference with a sample task.') }}</p>
            <button
              v-for="a in [agents[3], agents[0], agents[2]]"
              :key="a.name"
              class="btn outline-btn"
              @click="text = tr(a.input)"
            >
              {{ tr(a.input) }}
            </button>
          </div>
          <article v-for="(turn, i) in chat.turns" :key="i" class="stack">
            <div class="bubble">{{ turn.input }}</div>
            <h4>
              {{
                turn.replay
                  ? t('案例回放', 'Sample replay')
                  : models.find((m) => m.id === turn.usage?.model)?.name
              }}
            </h4>
            <div class="whitespace-pre-wrap">{{ turn.answer }}</div>
            <details v-if="turn.usage" class="small muted">
              <summary>
                {{ turn.usage.tokens }} tokens · TTFT {{ turn.usage.ttft }} s · {{ turn.usage.cost }}
                {{ tickets() }}
              </summary>
              {{ turn.usage.speed }} tok/s · {{ turn.usage.tools || t('独立推理', 'Independent') }} ·
              {{ turn.usage.hit ? t('缓存命中', 'Cache hit') : t('未命中', 'Cache miss') }}
            </details>
            <div class="notice" v-if="chat.start === i + 1">{{ t('上下文已清空', 'Context cleared') }}</div>
          </article>
          <div v-if="pending" class="stack">
            <div class="bubble">{{ pending }}</div>
            <strong role="status">{{ tr(phase) }}</strong>
            <div class="whitespace-pre-wrap">{{ draft }}</div>
          </div>
        </div>
        <div class="composer stack">
          <small v-if="bio.blocked || remote" class="notice">{{
            remote
              ? t('另一标签页正在推理', 'Another tab is running')
              : bio.state === 'Sleeping'
                ? t(
                    '睡眠维护至 08:00 UTC+8，可回放案例。',
                    'Maintenance until 08:00 UTC+8. Replay available.',
                  )
                : t('实例暂时离线。', 'Instance offline.')
          }}</small>
          <div v-if="error" class="error small" role="alert">
            {{ error }}　<RouterLink class="underline" to="/pricing">{{ t('查看方案', 'Plans') }}</RouterLink>
          </div>
          <div class="row spread small">
            <button class="row" :disabled="occupied" @click="send(true)">
              <History />{{ t('免费回放', 'Free replay') }}
            </button>
            <button
              v-if="chat.turns.at(-1)?.usage && chat.start < chat.turns.length"
              class="row"
              :disabled="occupied"
              @click="send(false, true)"
            >
              <RotateCcw />{{ t('重新生成', 'Regenerate') }}
            </button>
            <button
              class="row"
              :disabled="occupied || chat.start === chat.turns.length"
              @click="chat.start = chat.turns.length"
            >
              <Trash2 />{{ t('清空上下文', 'Clear context') }}
            </button>
          </div>
          <div class="inputbox">
            <textarea
              rows="2"
              maxlength="20000"
              aria-label="Prompt"
              v-model="text"
              :disabled="busy"
              :placeholder="t('输入消息，Shift + Enter 换行', 'Message · Shift + Enter for newline')"
              @keydown.enter="enter"
            ></textarea>
            <div class="row spread">
              <small
                >{{ plan.name }} · {{ remaining }} / {{ plan.daily }}　{{ t('预估', 'Estimate') }}
                {{ text.trim() ? quote.cost : 0 }} {{ tickets() }}</small
              >
              <button v-if="pending" class="btn primary" @click="stop">
                <Square />{{ t('停止', 'Stop') }}</button
              ><button v-else class="btn primary" :disabled="!text.trim() || occupied" @click="send()">
                {{ t('发送', 'Send') }}<ArrowUp />
              </button>
            </div>
          </div>
        </div>
      </section>
      <aside class="settings" v-if="right">
        <fieldset class="stack" :disabled="occupied">
          <h3>{{ t('模型参数', 'Parameters') }}</h3>
          <label class="field"
            >Agent<select v-model="s.agent">
              <option value="">{{ t('自动识别', 'Automatic') }}</option>
              <option v-for="a in agents" :key="a.name" :value="a.name">Human {{ a.name }}</option>
            </select></label
          >
          <label class="field"
            >{{ t('系统提示词', 'System prompt')
            }}<textarea
              v-model="s.system"
              rows="2"
              maxlength="3000"
              :placeholder="t('例如：简短回答或 JSON', 'Try brief or JSON')"
            ></textarea>
          </label>
          <label class="field"
            >{{ t('温度', 'Temperature') }}　{{ s.temperature
            }}<input type="range" min="0" max="1.5" step=".1" v-model.number="s.temperature"
          /></label>
          <label class="field"
            >{{ t('最大输出', 'Max output tokens') }}　{{ s.max
            }}<input type="range" min="8" max="4096" step="8" v-model.number="s.max"
          /></label>
          <label
            v-for="[key, title, options] in [
              ['effort', '推理预算|Reasoning effort', effortNames],
              ['priority', '注意力优先级|Attention priority', priorities],
            ] as const"
            :key="key"
            class="field"
            >{{ tr(title)
            }}<select v-model="s[key]">
              <option v-for="(v, i) in options" :key="v" :value="i">{{ tr(v) }}</option>
            </select></label
          >
          <label><input type="checkbox" v-model="s.stream" /> {{ t('流式输出', 'Streaming') }}</label>
          <label
            ><input type="checkbox" v-model="s.tools" :disabled="!model.tools" />
            {{ t('外部工具', 'External tools') }}</label
          >
          <label><input type="checkbox" v-model="s.context" /> {{ t('携带上下文', 'Use context') }}</label>
          <small>{{ contextSize }} / {{ model.context }}K tokens</small>
        </fieldset>
      </aside>
    </div>
  </div>
</template>
<style scoped>
.work {
  height: max(560px, calc(100dvh - var(--header)));
  display: flex;
  flex-direction: column;
}
.toolbar {
  padding: 9px 3%;
  border-bottom: 1px solid var(--line);
  flex-wrap: nowrap;
}
.workspace {
  flex: 1;
  min-height: 0;
  display: flex;
  position: relative;
}
aside {
  width: 275px;
  background: var(--card);
  overflow: auto;
  padding: 24px 20px 90px;
  flex: none;
  border-left: 1px solid var(--line);
  font-size: 0.93rem;
}
.history {
  width: 235px;
  border-right: 1px solid var(--line);
  border-left: none;
  gap: 10px;
}
.history button {
  flex: none;
}
.chat {
  flex: 1;
  padding: 0 4% 28px;
}
.thread,
.composer {
  width: min(100%, 820px);
  margin: 0 auto;
}
.thread {
  flex: 1;
  overflow: auto;
  padding-block: 25px;
  gap: 30px;
}
.empty {
  margin: auto;
}
.empty h1 {
  font-size: clamp(1.85rem, 3vw, 2.7rem);
}
.bubble {
  align-self: end;
  max-width: 90%;
  padding: 12px 18px;
  background: var(--soft);
  border-radius: 14px;
  white-space: pre-wrap;
}
.composer {
  gap: 10px;
}
.inputbox {
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 12px;
  background: var(--card);
}
.inputbox textarea {
  background: none;
  border: none;
  padding: 4px;
  resize: none;
}
.inputbox small {
  font-size: 0.78rem;
}
@media (max-width: 960px) {
  aside {
    position: absolute;
    inset: 0 0 0 auto;
    z-index: 3;
    box-shadow: 0 8px 16px #0001;
  }
  .history {
    left: 0;
    right: auto;
  }
  .chat {
    padding-bottom: 14px;
  }
  .thread {
    padding-block: 12px;
  }
  .empty {
    gap: 10px;
  }
  .work {
    height: max(540px, calc(100dvh - 81px));
  }
}
@media (max-width: 760px) {
  .work {
    height: max(540px, calc(100dvh - 66px));
  }
  .composer .row {
    gap: 6px;
  }
  .composer button {
    gap: 3px;
    font-size: 0.8rem;
  }
  .toolbar select {
    max-width: 66%;
  }
}
</style>
