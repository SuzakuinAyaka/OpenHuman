<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  LayoutDashboard,
  SquareTerminal,
  KeyRound,
  ChartColumn,
  Wallet,
  Bot,
  Brain,
  Settings,
  Copy,
  Trash2,
  ArrowUpRight,
} from '@lucide/vue'
import { db, plan, today, state, bill, occupied, reset, uid, type Usage } from '../stores/account'
import { models, agents } from '../mocks/catalog'
import { clock, day, dayMs, now } from '../mocks/runtime'
import { tr, t, stateName, tickets, nav } from '../i18n'
import Modal from '../components/Modal.vue'
import Trend from '../components/Trend.vue'
const tabs = [
  ['', '概览|Overview', LayoutDashboard],
  ['playground', 'Playground', SquareTerminal],
  ['keys', 'API 密钥|API Keys', KeyRound],
  ['usage', '用量|Usage', ChartColumn],
  ['billing', '账单|Billing', Wallet],
  ['agents', '智能体|Agents', Bot],
  ['memory', '记忆|Memory', Brain],
  ['settings', '设置|Settings', Settings],
] as const
const route = useRoute(),
  key = String(route.params.id || '')
const tab = tabs.find((x) => x[0] === key) ?? tabs[0]
const date = ref(7),
  model = ref(''),
  agent = ref(''),
  name = ref(''),
  feedback = ref(''),
  dialog = ref(''),
  amount = ref(100)
const dates = computed(() =>
  Array.from({ length: date.value }, (_, i) => day(now.value - (date.value - i - 1) * dayMs)),
)
const records = computed(() =>
  db.usage.filter(
    (u) =>
      dates.value.includes(day(u.time)) &&
      (!model.value || model.value === u.model) &&
      (!agent.value || agent.value === u.agent),
  ),
)
const demo = computed(() => !key && !db.usage.length)
const series = computed(() =>
  dates.value.map((d, i) => {
    const rows = records.value.filter((u) => day(u.time) === d)
    const count = [3, 6, 4, 9, 5, 7, 0][i]
    return demo.value ? [count, count * (130 + i * 34)] : [rows.length, total(rows, 'tokens')]
  }),
)
const total = (list: Usage[], k: 'ttft' | 'tokens' | 'speed' | 'hit' | 'cost') =>
  list.reduce((n, u) => n + Number(u[k]), 0)
const avg = (k: 'ttft' | 'speed' | 'hit', factor = 1) =>
  today.value.length ? ((total(today.value, k) * factor) / today.value.length).toFixed(1) : '—'
const stats = computed(() => [
  ['今日请求|Requests today', today.value.length + ' / ' + plan.value.daily],
  ['当前订阅|Plan', plan.value.name],
  ['剩余饭票|Tickets', db.balance],
  ['今日 Token|Tokens today', total(today.value, 'tokens')],
  ['平均 TTFT|Mean TTFT', avg('ttft') + ' s'],
  ['平均速度|Mean speed', avg('speed') + ' tok/s'],
  ['缓存命中率|Cache hit rate', avg('hit', 100) + '%'],
  ['实例状态|Instance', stateName(state.value)],
])
async function copy(value: string) {
  await navigator.clipboard.writeText(value)
  feedback.value = t('已复制', 'Copied')
  setTimeout(() => (feedback.value = ''), 1800)
}
function createKey() {
  if (!name.value.trim()) return
  db.keys.push({ name: name.value.trim(), value: 'oh_mock_' + uid() })
  name.value = ''
}
function download() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }))
  a.download = 'openhuman.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function confirm() {
  if (dialog.value === 'reset') reset()
  else if (dialog.value === 'topup') bill('充值|Top-up', amount.value)
  else db.keys = db.keys.filter((x) => x.value !== dialog.value)
  dialog.value = ''
}
</script>
<template>
  <div class="shell">
    <aside>
      <strong>{{ db.name || 'Developer' }}</strong>
      <RouterLink
        v-for="[id, title, icon] in tabs"
        :key="id"
        :to="id === 'playground' ? '/playground' : id ? '/console/' + id : '/console'"
        class="row"
        ><component :is="icon" />{{ tr(title) }}</RouterLink
      >
    </aside>
    <section class="stack">
      <div class="row spread mb-4">
        <h1 class="text-4xl">{{ tr(tab[1]) }}</h1>
        <small>{{ t('本地工作空间', 'Local workspace') }} / {{ plan.name }}</small>
      </div>
      <template v-if="!key || key === 'usage'">
        <div v-if="!key" class="grid4">
          <div class="stat" v-for="[k, v] in stats" :key="k">
            <small>{{ tr(String(k)) }}</small>
            <h3 class="mt-3">{{ v }}</h3>
          </div>
        </div>
        <div v-else class="row">
          <select v-model="date" aria-label="Date range">
            <option v-for="n in [1, 7, 30, 90]" :key="n" :value="n">
              {{ t('最近 ', 'Last ') }}{{ n }}{{ t(' 天', ' days') }}
            </option>
          </select>
          <select v-model="model" aria-label="Model">
            <option value="">{{ t('全部模型', 'All models') }}</option>
            <option v-for="m in models" :key="m.id" :value="m.id">{{ m.name }}</option>
          </select>
          <select v-model="agent" aria-label="Agent">
            <option value="">{{ t('全部智能体', 'All agents') }}</option>
            <option v-for="a in agents" :key="a.name">{{ a.name }}</option>
          </select>
        </div>
        <small v-if="demo">{{
          t(
            '尚无请求，以下为示例趋势，未计入账本。',
            'No requests yet. Sample trends below are excluded from billing.',
          )
        }}</small>
        <div class="grid2">
          <Trend
            v-for="(label, i) in ['请求数|Requests', 'Tokens']"
            :key="label"
            :title="tr(label)"
            :labels="dates.map((d) => d.slice(5))"
            :values="series.map((s) => s[i])"
            :bar="!!i"
          />
        </div>
        <div class="row spread">
          <h3>{{ t('请求记录', 'Requests') }} · {{ records.length }}</h3>
          <RouterLink class="btn" to="/playground">Playground <ArrowUpRight /></RouterLink>
        </div>
        <p v-if="!records.length">{{ t('此范围内暂无调用。', 'No calls in this range.') }}</p>
        <div v-else class="table">
          <table>
            <thead>
              <tr>
                <th>UTC+8</th>
                <th>{{ nav('models') }}</th>
                <th>Agent</th>
                <th>Tokens</th>
                <th>{{ tickets() }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in records" :key="u.time">
                <td>{{ clock(u.time).slice(0, 16).replace('T', ' ') }}</td>
                <td>{{ u.model }}</td>
                <td>{{ u.agent || '—' }}</td>
                <td>{{ u.tokens }}</td>
                <td>{{ u.cost }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
      <template v-if="key === 'keys'">
        <p>
          {{
            t(
              '模拟密钥以明文保存在此浏览器，仅供本地示例使用。',
              'Mock keys are stored as plain text in this browser for local examples.',
            )
          }}
        </p>
        <form @submit.prevent="createKey" class="row">
          <input
            v-model="name"
            :aria-label="t('名称', 'Name')"
            :placeholder="t('密钥名称', 'Key name')"
            required
            maxlength="45"
          /><button class="btn primary" :disabled="!name.trim()">{{ t('生成密钥', 'Create key') }}</button
          ><span role="status">{{ feedback }}</span>
        </form>
        <div v-for="k in db.keys" :key="k.value" class="row spread rule">
          <input v-model="k.name" maxlength="45" :aria-label="t('重命名', 'Rename')" /><code>{{
            k.value
          }}</code>
          <div>
            <button class="icon" :aria-label="t('复制', 'Copy')" @click="copy(k.value)"><Copy /></button
            ><button class="icon" :aria-label="t('删除', 'Delete')" @click="dialog = k.value">
              <Trash2 />
            </button>
          </div>
        </div>
      </template>
      <template v-if="key === 'billing'">
        <div class="panel stack">
          <small>{{ t('模拟余额', 'Simulated balance') }}</small>
          <h2>{{ db.balance }} {{ tickets() }}</h2>
          <div class="row">
            <button class="btn primary" @click="dialog = 'topup'">
              {{ t('模拟充值', 'Top up') }}</button><RouterLink class="btn" to="/pricing">{{
              t('管理订阅', 'Manage plan')
            }}</RouterLink>
          </div>
          <p>
            {{ plan.name }} · {{ plan.price }} {{ tickets() }} / {{ t('月', 'month') }}　{{
              db.renew ? t('下次续费 ', 'Next renewal ') + db.renew + '-01' : ''
            }}
          </p>
        </div>
        <h3>{{ t('账单历史', 'Transactions') }}</h3>
        <div v-for="(b, i) in db.ledger" :key="i" class="row spread rule">
          <small>{{ clock(b.time).slice(0, 16).replace('T', ' ') }}</small>{{ tr(b.detail)
          }}<b>{{ b.amount }}</b>
        </div>
        <p>{{ t('初始余额', 'Opening balance') }}　+500</p></template
      >
      <template v-if="key === 'agents'"
        ><RouterLink
          v-for="a in agents"
          :key="a.name"
          class="row spread rule"
          :to="'/playground?agent=' + a.name"
          ><strong>Human {{ a.name }}</strong
          >{{ tr(a.desc)
          }}<small
            >{{ db.usage.filter((u) => u.agent === a.name).length }} {{ t('次请求', 'calls') }} ↗</small
          ></RouterLink
        ></template
      >
      <template v-if="key === 'memory'">
        <p>
          {{
            t(
              '最近任务用于匹配和召回，超出方案容量的旧条目暂停使用。',
              'Recent prompts enable recall. Older entries beyond the plan limit are inactive.',
            )
          }}
          {{ db.memory.length }} / {{ plan.memory }}
        </p>
        <div class="row" v-for="(_, i) in db.memory" :key="i">
          <input
            class="flex-1"
            v-model="db.memory[i]"
            :aria-label="'Memory ' + (i + 1)"
            maxlength="20000"
          /><button class="icon" :aria-label="t('删除', 'Delete')" @click="db.memory.splice(i, 1)">
            <Trash2 />
          </button>
        </div>
        <RouterLink to="/playground" class="btn">Playground <ArrowUpRight /></RouterLink
      ></template>
      <template v-if="key === 'settings'"
        ><label class="field max-w-sm"
          >{{ t('显示名称（自动保存）', 'Display name (autosaved)') }}<input v-model="db.name" maxlength="40"
        /></label>
        <button class="btn" @click="download">{{ t('导出本地数据', 'Export local data') }}</button>
        <button class="btn error" :disabled="occupied" @click="dialog = 'reset'">
          {{ t('恢复默认模拟数据', 'Reset simulation') }}
        </button></template
      >
      <Modal v-if="dialog" @close="dialog = ''" :title="t('请确认', 'Please confirm')"
        ><label v-if="dialog === 'topup'" class="field"
          >{{ t('模拟充值，无真实支付', 'Mock top-up. No payment.')
          }}<select v-model="amount">
            <option v-for="n in [100, 500, 1000]" :key="n" :value="n">{{ n }} {{ tickets() }}</option>
          </select></label
        >
        <p v-else>
          {{
            dialog === 'reset'
              ? t(
                  '清除会话、密钥、记忆和账本，恢复初始账户？',
                  'Erase chats, keys, memory and ledger and restore defaults?',
                )
              : t('删除此模拟密钥？', 'Delete this mock key?')
          }}
        </p>
        <button class="btn primary" :disabled="occupied" @click="confirm">
          {{ t('确认', 'Confirm') }}
        </button></Modal
      >
    </section>
  </div>
</template>
<style scoped>
.shell {
  display: grid;
  grid-template-columns: 220px 1fr;
  min-height: calc(100dvh - 81px);
}
aside {
  background: var(--card);
  padding: 35px 18px;
  border-right: 1px solid var(--line);
}
aside strong {
  display: block;
  padding: 0 12px 24px;
}
aside a {
  padding: 12px;
  font-size: 0.94rem;
  border-radius: 7px;
  margin-block: 4px;
}
aside .router-link-exact-active,
.stat {
  background: var(--soft);
}
section {
  padding: 4vw 4vw 100px;
}
section h1 {
  font-size: clamp(2rem, 3vw, 2.65rem);
}
.stat {
  padding: 21px;
  border-radius: 10px;
}
.grid4 {
  gap: 12px;
}
@media (max-width: 940px) {
  .shell {
    display: block;
  }
  aside {
    display: flex;
    overflow: auto;
    gap: 6px;
    padding: 6px 14px;
  }
  aside strong {
    display: none;
  }
  aside a {
    white-space: nowrap;
    flex: none;
  }
  .stat {
    padding: 14px;
  }
  .stat h3 {
    font-size: 1.13rem;
  }
  section {
    padding-top: 32px;
  }
}
</style>
