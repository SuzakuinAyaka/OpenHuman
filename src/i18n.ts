import { ref, watchEffect } from 'vue'
export const en = ref(localStorage.getItem('oh-lang') === 'en')
export const theme = ref(localStorage.getItem('oh-theme') || 'system')
export const t = (zh: string, english: string) => (en.value ? english : zh)
export const tr = (pair: string) => pair.split('|')[en.value ? 1 : 0] || pair.split('|')[0]
export const tickets = () => t('饭票', 'tickets')
watchEffect(() => {
  document.documentElement.lang = t('zh-CN', 'en')
  document.documentElement.dataset.theme = theme.value
  localStorage.setItem('oh-lang', t('zh', 'en'))
  localStorage.setItem('oh-theme', theme.value)
})
export const paths: Record<string, string> = {
  '': '首页|Home',
  models: '模型|Models',
  agents: '智能体|Agents',
  technology: '技术架构|Technology',
  research: '持续学习|Research',
  benchmarks: '模型评测|Benchmarks',
  docs: '开发者文档|Documentation',
  pricing: '定价|Pricing',
  about: '关于我们|About',
  changelog: '更新日志|Changelog',
  status: '系统状态|Status',
  console: '控制台|Console',
  playground: 'Playground',
}
export const nav = (key: string) => tr(paths[key] || key)
export const states: Record<string, string> = {
  Online: '在线',
  Thinking: '思考中',
  Overthinking: '过度思考',
  Learning: '学习中',
  Sleeping: '睡眠维护',
  Refueling: '补充营养',
  Offline: '离线',
}
export const stateName = (s: string) => t(states[s] || s, s)
