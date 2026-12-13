import type { Model } from './catalog'
import { estimate } from '../stores/engine'
// 雷达图专用的虚构对照组，不属于可调用模型，也不进入计费和推理。
export const references = [
  {
    name: 'Claude Fable 5.2',
    values: [100, 96, 100, 99, 100, 98, 100, 97, 100],
    note: '长上下文 100 分。在 4,096 页技术规范中找出了唯一一处矛盾，并准确指出那是评委午休前改的。|100 for long context. Located the only contradiction in a 4,096-page specification and traced it to the judges’ last edit before lunch.',
  },
  {
    name: 'GPT-6.3 Astra',
    values: [97, 100, 99, 100, 98, 100, 97, 100, 99],
    note: '数学推理 100 分。解完压轴题后，顺便证明了这张试卷的分值上限不够用。|100 for mathematical reasoning. After solving the final problem, it proved the marking scheme needed more points.',
  },
]
export const dimensions = [
  '软件工程|Software engineering',
  '数学推理|Math reasoning',
  '工具使用|Agentic tool use',
  '指令遵循|Instruction following',
  '长上下文|Long context',
  '知识迁移|Knowledge transfer',
  '独立解题|Independent reasoning',
  '任务完成|Task completion',
  '能效|Energy efficiency',
]
export function scores(m: Model, e: number, tools: boolean) {
  const r = estimate(m, e, tools, false)
  // 合成评分使用同一尺度。工具提升任务交付，不增加独立解题分数。
  const base =
    (m.size === '2B' ? 7 : 13) + { Flash: -2, Pro: 3, Adaptive: 2, Balanced: 0, Thinking: 2 }[m.mode] + e - 1
  const gains = tools && m.tools ? [3, 2, 5, 1, 1, 2, 0, 2, 0] : dimensions.map(() => 0)
  return [1, -1, -2, 2, -1, 0, -3, 1, 0].map((n, i) => {
    const value =
      i === 8 ? 20 - Math.sqrt(r.seconds) * 0.85 : base + n + gains[i] - (r.over && i === 7 ? 5 : 0)
    return Math.max(1, Math.round(value))
  })
}
