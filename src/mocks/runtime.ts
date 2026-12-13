import { ref, computed } from 'vue'
export const dayMs = 86400000
export const clock = (ms = Date.now()) => new Date(ms + 8 * 3600000).toISOString()
export const day = (ms = Date.now()) => clock(ms).slice(0, 10)
export const now = ref(Date.now())
setInterval(() => (now.value = Date.now()), 1000)
export const services = [
  'API Gateway',
  'Biological Inference Engine',
  'Long-term Memory',
  'Working Memory',
  'Coding Agent',
  'External Model Router',
  'Nutrition System',
  'Billing',
  'Authentication',
]
export const health = [
  '正常运行|Operational',
  '性能下降|Degraded Performance',
  '部分中断|Partial Outage',
  '严重中断|Major Outage',
  '计划维护|Scheduled Maintenance',
]
export const events = [
  { desc: '夜间睡眠与记忆巩固|Sleep and memory consolidation', length: 480, level: 4, systems: [1, 3, 4] },
  {
    desc: '营养储备不足，降低推理吞吐量|Low nutrition, reducing inference throughput',
    length: 40,
    level: 1,
    systems: [1, 6],
  },
  {
    desc: '过度思考导致首字延迟升高|Overthinking increased first-token latency',
    length: 25,
    level: 1,
    systems: [1],
  },
  {
    desc: '新 Galgame 发售，非关键任务调度延迟|Visual novel release delayed noncritical tasks',
    length: 35,
    level: 2,
    systems: [4, 5],
  },
  {
    desc: '唯一碳基实例暂时离线|Sole biological instance offline',
    length: 15,
    level: 3,
    systems: [1, 3, 4, 5],
  },
]
export function incidents(ms: number) {
  const d = Math.floor((ms + 28800000) / dayMs)
  const seed = Math.abs(Math.imul(d, 2654435761))
  const rows = [{ ...events[0], start: 0, index: 0 }]
  if (seed % 4 === 0) {
    const index = 1 + ((seed >>> 9) % 4)
    rows.push({ ...events[index], start: 540 + ((seed >>> 12) % 780), index })
  }
  return rows
}
export function runtime(ms: number) {
  const minute = Number(clock(ms).slice(11, 13)) * 60 + Number(clock(ms).slice(14, 16))
  const event = incidents(ms).find((e) => minute >= e.start && minute < e.start + e.length)
  const hour = Math.floor(minute / 60)
  const state =
    event?.index === 0
      ? 'Sleeping'
      : event?.index === 4
        ? 'Offline'
        : event?.index === 2
          ? 'Overthinking'
          : event?.index === 1 || [8, 12, 18].includes(hour)
            ? 'Refueling'
            : hour === 23
              ? 'Learning'
              : 'Online'
  return {
    state,
    event,
    minute,
    blocked: state === 'Sleeping' || state === 'Offline',
    nutrition: event?.index === 1 ? 12 : Math.round(92 - ((minute + 360) % 360) / 9),
    factor: event?.index === 2 ? 2.2 : event ? 1.6 : state === 'Online' ? 1 : 1.4,
  }
}
export const bio = computed(() => runtime(now.value))
export const hm = (min: number) =>
  [Math.floor(min / 60), min % 60].map((x) => String(x).padStart(2, '0')).join(':')
