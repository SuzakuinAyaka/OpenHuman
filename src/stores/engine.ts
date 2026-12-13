import { agents, modelById, type Model } from '../mocks/catalog'
import { t, tr } from '../i18n'
import { bio, hm, runtime } from '../mocks/runtime'
import {
  db,
  bill,
  runningConfig,
  phase,
  draft,
  plan,
  today,
  remaining,
  lengthOf,
  exclusive,
  money,
  context,
  mode,
  type Usage,
} from './account'
export type Settings = typeof db.settings
export function estimate(m: Model, effort: number, tools: boolean, difficult: boolean) {
  const budget = m.mode === 'Adaptive' ? (difficult ? 1.8 : 0.55) : 1
  const over = !difficult && (m.mode === 'Pro' || effort === 3)
  const factor = [0.55, 1, 1.6, 2.5][effort] * budget
  return {
    over,
    factor,
    seconds: Math.round((m.ttft * factor + (tools ? 6 : 0)) * (over ? 1.4 : 1) * 10) / 10,
  }
}
export const attention = (s: Settings) =>
  [32, 12, s.tools ? 20 : 0, 22, 14].map((x, i) => x + ([0, 1, 3, 4][s.priority] === i ? 24 : 0))
const patterns = [
  /代码|编程|code|function|程序|typescript|python/i,
  /终端|命令|bash|shell|端口/i,
  /研究|论文|比较|调研|research|compare/i,
  /数学|微分|导数|math|differentiat|\d\s*[-+*/]/i,
  /审查|测试|review|test/i,
  /设计|界面|design|ui\b/i,
  /拆解|规划|plan|调度/i,
  /galgame|动漫|anime/i,
]
export function preview(raw: string, s: Settings = db.settings, api = false, replay = false) {
  const input = raw.trim(),
    m = modelById(s.model),
    p = plan.value
  const agent = agents.find((a) => a.name === s.agent)
  const task = agent ?? agents[patterns.findIndex((re) => re.test(input))]
  const difficult = input.length > 60 || (!!task && task.name !== 'Gal')
  const mem = replay ? [] : db.memory.slice(0, p.memory)
  const hit = mem.some((x) => x === input)
  const use = s.tools && m.tools && (!hit || s.priority === 1)
  const policy = estimate(m, s.effort, use, difficult)
  const tools = use ? task?.tools.split(',')[0] || 'Docs' : ''
  const history = api || !s.context ? [] : context.value
  const last = history.at(-1)?.input
  const inputCount =
    lengthOf(input + s.system) + history.reduce((n, x) => n + lengthOf(x.input + x.answer), 0)
  const math = input.match(/^\s*(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)\s*[=?？]?$/)
  let body = task
    ? tr(task.output)
    : t(
        '先确定一个可验证的目标，再用最小样例检查输入和预期结果，最后记录边界条件。',
        'Set a verifiable goal. Check inputs and expected results with a minimal example, then document edge cases.',
      )
  if (math) {
    const a = Number(math[1]),
      b = Number(math[3])
    body =
      math[2] === '/' && !b
        ? t('除数不能为零。', 'Division by zero is undefined.')
        : String(({ '+': a + b, '-': a - b, '*': a * b, '/': a / b } as Record<string, number>)[math[2]])
  } else if (/你好|^hi\b|hello/i.test(input))
    body = t(
      '你好，我是 OpenHuman 的 Soma。你可以让我求导、检查代码或设计研究方案。',
      'Hello, I’m Soma by OpenHuman. Try a derivative, a code review or a research plan.',
    )
  else if (/biocore|碳基|openhuman|soma/i.test(input))
    body = t(
      'BioCore 在同一碳基实例上切换推理策略。它的标称功耗约 20 W，每日需要 8 小时睡眠维护。',
      'BioCore switches policies on a single biological instance. Nominal power is 20 W, with eight hours of sleep maintenance daily.',
    )
  else if (/刚才|上一个|previous|last prompt/i.test(input))
    body = last || t('当前上下文为空。', 'The current context is empty.')
  else if (task?.name === 'Code' && !agent && !/重复/.test(input))
    body =
      t('为核心逻辑提取纯函数，例如求和：', 'Extract a pure function, for example:') +
      '\nconst sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)\n' +
      t('验证空数组、负数和重复值。', 'Check empty arrays, negatives and duplicates.')
  const recall = hit ? input : s.priority === 3 ? mem[0] : last
  const pieces = [body]
  if (!math && !/简短|brief|concise/i.test(s.system) && m.mode !== 'Flash') {
    if (task) pieces.push(tr(task.flow))
    if (s.priority === 2) pieces.push(t('复核目标：', 'Goal check: ') + input.slice(0, 60))
    if (s.effort >= 2)
      pieces.push(
        t(
          '复核时用反例检验结论，并记录未覆盖的假设。',
          'Review with a counterexample and list untested assumptions.',
        ),
      )
    if (s.temperature > 0.85 || s.priority === 1)
      pieces.push(
        t('也可以从预期结果反推最少步骤。', 'Alternatively, work backwards from the desired outcome.'),
      )
    if (recall) pieces.push(t('关联上下文：', 'Related context: ') + recall.slice(0, 80))
  }
  if (tools) pieces.push(t('已模拟检索：', 'Simulated lookup: ') + tools)
  if (s.temperature < 0.25 && pieces.length > 1 && !tools) pieces.splice(1)
  const result = /json/i.test(s.system) ? JSON.stringify({ answer: pieces.join(' ') }) : pieces.join('\n\n')
  let answer = '',
    units = 0
  for (const c of result) {
    units += c.charCodeAt(0) > 127 ? 1 : 0.3
    if (units > s.max) break
    answer += c
  }
  const tokens = inputCount + lengthOf(answer)
  const cost = Math.max(0.0001, money((tokens / 1000) * m.cost * policy.factor + (use ? 0.05 : 0)))
  const factor = bio.value.factor / mode.value.speed
  const ttft = Math.max(
    1,
    Math.round(policy.seconds * factor * (hit ? 0.55 : 1) * (use && p.name === 'Pro' ? 0.85 : 1)),
  )
  const speed = Math.max(1, Math.round(m.speed / factor))
  const stats = { model: m.id, agent: s.agent, tokens, ttft, speed, cost, tools, hit }
  return { answer, stats, policy, inputCount, task }
}
export function failure(s: Settings, r: ReturnType<typeof preview>) {
  const rt = runtime(Date.now()),
    p = plan.value,
    m = modelById(s.model)
  if (rt.blocked)
    return rt.state === 'Sleeping'
      ? '503 SLEEP_MAINTENANCE · 08:00 UTC+8'
      : '503 INSTANCE_OFFLINE · ' + hm(rt.event!.start + rt.event!.length) + ' UTC+8'
  if (
    (s.agent && db.plan === 0 && !['Code', 'Math'].includes(s.agent)) ||
    (m.mode === 'Pro' && !p.pro) ||
    (m.mode === 'Adaptive' && !p.adaptive)
  )
    return '403 PLAN_RESTRICTED'
  if (s.tools && !m.tools) return '400 TOOLS_UNAVAILABLE'
  if (
    !remaining.value ||
    (r.stats.tools && today.value.filter((u) => u.tools).length >= p.external) ||
    (['Thinking', 'Pro'].includes(m.mode) &&
      today.value.filter((u) => modelById(u.model).mode === m.mode).length >=
        (m.mode === 'Pro' ? p.pro : p.thinking))
  )
    return '429 COGNITIVE_QUOTA_EXCEEDED'
  if (r.inputCount + s.max > m.context * 1024) return '507 CONTEXT_CAPACITY_EXCEEDED'
  if (r.stats.cost > db.balance) return '402 INSUFFICIENT_NUTRITION_BALANCE'
  if (r.stats.ttft > 350) return '408 BIOLOGICAL_RESPONSE_TIMEOUT'
  return ''
}
let stopped = false
export function stop() {
  stopped = true
}
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
export async function infer(
  input: string,
  s: Settings,
  done: (answer: string, u?: Usage) => void,
  replay = false,
  api = false,
  budget = Infinity,
) {
  const snapshot = { ...s, ...(replay ? { context: false, system: '', stream: true, max: 512 } : {}) }
  let error = ''
  const accepted = await exclusive(async () => {
    stopped = false
    const r = preview(input, snapshot, api, replay)
    if (!replay) {
      error = failure(snapshot, r)
      if (!error && budget < r.stats.cost) error = '402 INSUFFICIENT_NUTRITION_BALANCE'
      if (error) return
    }
    if (!replay) runningConfig.value = { settings: snapshot, tokens: r.inputCount }
    const steps = ['理解请求|Understanding request', '分配认知资源|Allocating cognitive resources']
    if (r.stats.tools)
      steps.push('检索文档|Searching documentation', '咨询外部模型|Consulting external models')
    if (r.policy.over) steps.push('过度思考|Overthinking')
    if (snapshot.effort >= 2) steps.push('复核方案|Reviewing implementation')
    for (const step of steps) {
      phase.value = step
      await wait((450 + Math.min(r.stats.ttft * 40, 3200)) / steps.length)
      if (stopped) return
    }
    phase.value = '生成回复|Generating response'
    if (snapshot.stream) {
      const chars = Array.from(r.answer)
      for (let i = 0; i < chars.length; i += 3) {
        if (stopped) return
        draft.value += chars.slice(i, i + 3).join('')
        await wait(Math.min(65, 800 / r.stats.speed))
      }
    }
    if (stopped) return
    if (replay) {
      done(r.answer)
      return
    }
    const usage = { ...r.stats, time: Date.now() }
    db.usage.unshift(usage)
    bill(usage.model, -usage.cost)
    db.memory = [input, ...db.memory.filter((x) => x !== input)].slice(
      0,
      Math.max(plan.value.memory, db.memory.length),
    )
    done(r.answer, usage)
  })
  return !accepted
    ? '409 INSTANCE_BUSY'
    : error || (stopped ? t('已停止，未扣费', 'Stopped without charge') : '')
}
