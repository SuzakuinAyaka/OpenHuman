import { computed, reactive, ref, watch } from 'vue'
import { models, modes, plans, modelById } from '../mocks/catalog'
import { clock, day, now, bio } from '../mocks/runtime'
import { t } from '../i18n'
export type Usage = {
  time: number
  model: string
  agent: string
  tokens: number
  ttft: number
  speed: number
  cost: number
  tools: string
  hit: boolean
}
export type Turn = { input: string; answer: string; usage?: Usage; replay?: boolean }
export type Chat = { id: string; turns: Turn[]; start: number }
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('')
const key = 'oh-workspace-v1'
export function newChat(): Chat {
  return { id: uid(), turns: [], start: 0 }
}
function defaults() {
  const chat = newChat()
  return {
    name: 'Developer',
    plan: 0,
    renew: '',
    balance: 500,
    mode: 1,
    keys: [] as { name: string; value: string }[],
    memory: [] as string[],
    usage: [] as Usage[],
    ledger: [] as { time: number; detail: string; amount: number }[],
    chats: [chat],
    active: chat.id,
    settings: {
      model: models[0].id,
      system: '',
      agent: '',
      temperature: 0.7,
      max: 512,
      effort: 1,
      priority: 0,
      tools: false,
      stream: true,
      context: true,
    },
  }
}
function read() {
  return JSON.parse(localStorage.getItem(key) || 'null') as ReturnType<typeof defaults> | null
}
export const db = reactive(read() || defaults())
export const plan = computed(() => plans[db.plan])
export const mode = computed(() => modes[db.mode])
export const model = computed(() => modelById(db.settings.model))
export const chat = computed(() => db.chats.find((c) => c.id === db.active) ?? db.chats[0])
export const today = computed(() => db.usage.filter((u) => day(u.time) === day(now.value)))
export const remaining = computed(() => Math.max(0, plan.value.daily - today.value.length))
export const money = (n: number) => Number(n.toFixed(4))
export const warning = ref('')
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db))
  } catch {
    warning.value = t(
      '本地空间不足，请导出数据并清理记录。',
      'Storage full. Export your data and clear history.',
    )
  }
}
save()
let syncing = false
watch(
  db,
  () => {
    if (!syncing) save()
  },
  { flush: 'sync' },
)
function sync() {
  const data = read()
  if (!data) return
  syncing = true
  Object.assign(db, data)
  syncing = false
}
export const busy = ref(false),
  remote = ref(false),
  phase = ref(''),
  draft = ref('')
export const runningConfig = ref<{ settings: typeof db.settings; tokens: number }>()
const lockKey = 'oh-inference'
export const occupied = computed(() => busy.value || remote.value)
function syncLock() {
  remote.value = !busy.value && Number(localStorage.getItem(lockKey)) > Date.now()
}
window.addEventListener('storage', (e) => {
  if (e.key === key) sync()
  if (e.key === lockKey) syncLock()
})
syncLock()
export const state = computed(() =>
  occupied.value ? (phase.value === '过度思考|Overthinking' ? 'Overthinking' : 'Thinking') : bio.value.state,
)
export function bill(detail: string, amount: number) {
  db.balance = money(db.balance + amount)
  db.ledger.unshift({ detail, amount, time: Date.now() })
}
function nextMonth(month: string) {
  const d = new Date(month + '-01T00:00:00Z')
  d.setUTCMonth(d.getUTCMonth() + 1)
  return d.toISOString().slice(0, 7)
}
export function subscribe(index: number) {
  const p = plans[index]
  if (p.price > db.balance || occupied.value) return false
  bill(p.name, -p.price)
  db.plan = index
  db.renew = index ? nextMonth(clock().slice(0, 7)) : ''
  return true
}
function refresh() {
  syncLock()
  if (occupied.value) return
  while (db.renew && clock().slice(0, 7) >= db.renew) {
    if (db.balance < plan.value.price) {
      subscribe(0)
      break
    }
    bill(plan.value.name + ' ↻', -plan.value.price)
    db.renew = nextMonth(db.renew)
  }
}
refresh()
setInterval(refresh, 1000)
export function reset() {
  if (!occupied.value) {
    Object.assign(db, defaults())
    warning.value = ''
  }
}
export function addChat() {
  const c = newChat()
  db.chats.unshift(c)
  db.active = c.id
}
export const context = computed(() =>
  db.settings.context ? chat.value.turns.slice(chat.value.start).filter((x) => x.usage) : [],
)
export const lengthOf = (s: string) =>
  Math.ceil(Array.from(s).reduce((n, c) => n + (c.charCodeAt(0) > 127 ? 1 : 0.3), 0))
export const contextSize = computed(
  () => context.value.reduce((n, x) => n + lengthOf(x.input + x.answer), 0) + lengthOf(db.settings.system),
)
export async function exclusive(job: () => Promise<void>) {
  if (occupied.value) return false
  const run = async () => {
    busy.value = true
    const mark = () => localStorage.setItem(lockKey, String(Date.now() + 15000))
    mark()
    const heartbeat = setInterval(mark, 5000)
    try {
      await job()
      return true
    } finally {
      clearInterval(heartbeat)
      localStorage.removeItem(lockKey)
      runningConfig.value = undefined
      busy.value = false
      phase.value = ''
      draft.value = ''
      syncLock()
    }
  }
  if (!navigator.locks) return run()
  return navigator.locks.request(lockKey, { ifAvailable: true }, (lock) => (lock ? run() : false))
}
