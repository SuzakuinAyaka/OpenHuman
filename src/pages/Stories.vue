<script setup lang="ts">
import { useRoute } from 'vue-router'
import Plate from '../components/Plate.vue'
import { ArrowRight } from '@lucide/vue'
import { tr, t, nav } from '../i18n'
import { models } from '../mocks/catalog'
const page = useRoute().path.slice(1)
const topics = [
  [
    '持续学习|Continuous learning',
    '把一次成功解法拆成下一次可以检验的假设。|Turn a solution into a hypothesis to test next time.',
  ],
  [
    '知识蒸馏|Knowledge distillation',
    '从教师模型的示例中抽取原理，移除答案后重新推导。|Extract principles from teacher examples, then derive without the answer.',
  ],
  [
    '经验回放|Experience replay',
    '交替复习成功案例与失败案例，观察错误是否复现。|Alternate successful and failed cases to detect recurring errors.',
  ],
  [
    '奖励塑形|Reward shaping',
    '将验证和纠错纳入反馈，避免只奖励输出长度。|Reward verification and correction alongside completion.',
  ],
  [
    '注意力对齐|Attention alignment',
    '让每个工作阶段重新核对原始目标和验收条件。|Check the original objective and acceptance criteria at each stage.',
  ],
  [
    '自适应推理计算|Adaptive test-time compute',
    '依据不确定性追加验证，简单任务提前结束。|Allocate review by uncertainty and stop simple tasks early.',
  ],
  [
    '睡眠巩固|Sleep consolidation',
    '为复习和记忆整合保留固定的离线时间。|Reserve predictable offline time for memory consolidation.',
  ],
  [
    '工具增强推理|Tool-augmented reasoning',
    '分别记录借助工具的交付表现和移除工具后的独立复现。|Measure assisted delivery and independent reproduction separately.',
  ],
]
const notes = [
  [
    '32B Adaptive Experimental',
    models[4].date,
    '动态认知预算|Dynamic reasoning budgets',
    '简单任务更早结束|Earlier exits on simple tasks',
    '减少简单请求触发 Extra High 的概率|Fewer simple requests trigger Extra High',
    'Pro 仍可能过度思考|Pro may still overthink',
  ],
  [
    '32B',
    models[0].date,
    'MoE-like 领域路由与外部教师协作|Expert routing and teacher collaboration',
    '长上下文召回改善|Improved long-context recall',
    '改善原始目标保留，修正部分工具研究无法收敛的问题|Retained original goals and bounded tool research loops',
    '单实例无法并发推理|One instance still cannot run concurrent inference',
  ],
  [
    '2B.1',
    models[7].date,
    '高预算 Pro 模式|High-budget Pro mode',
    '增加多阶段复核|Added staged review',
    '减少工具重复调用|Fewer duplicate calls',
    'Galgame LoRA 已合并至基座权重，暂不支持单独卸载|Galgame LoRA is merged into base weights and cannot be removed separately',
  ],
  [
    '2B',
    models[5].date,
    '初始对话与 Flash 路径|Initial dialogue and Flash routing',
    '缩短日常交互等待|Shorter waits for everyday tasks',
    '修复首次唤醒丢失输入|Restored input on first wake-up',
    '睡眠期间服务不可用|Unavailable during sleep',
  ],
]
</script>
<template>
  <div class="page wrap">
    <template v-if="page === 'research'"
      ><div class="intro">
        <h1>{{ nav(page) }}</h1>
        <p>
          {{
            t(
              '工具调用与独立解决问题是两种能力。我们关心下一次没有工具时，哪些方法仍然有效。',
              'Tool use and independent problem solving are distinct. We ask which methods survive when the tools are removed.',
            )
          }}
        </p>
      </div>
      <div class="row panel spread mb-12">
        <div
          class="row"
          v-for="s in [
            '外部协助|Assistance',
            '理解原理|Principles',
            '独立复现|Reproduction',
            '变式训练|Variation',
            '能力内化|Internalization',
          ]"
          :key="s"
        >
          {{ tr(s) }} <ArrowRight />
        </div>
        ↻
      </div>
      <div class="grid4">
        <article class="rule stack" v-for="([title, body], i) in topics" :key="title">
          <Plate :index="i" />
          <h3>{{ tr(title) }}</h3>
          <p>{{ tr(body) }}</p>
        </article>
      </div>
      <RouterLink to="/benchmarks" class="btn mt-8">{{ nav('benchmarks') }} <ArrowRight /></RouterLink
    ></template>
    <template v-else-if="page === 'changelog'"
      ><div class="intro">
        <h1>{{ nav(page) }}</h1>
        <p>
          {{
            t(
              '从短文本对话到自适应推理，追踪 Soma 每次更新如何改变同一个 BioCore 实例的工作方式。',
              'From short exchanges to adaptive reasoning, follow how each Soma release changes the way one BioCore works.',
            )
          }}
        </p>
      </div>
      <article v-for="[version, date, ...items] in notes" :key="version" class="grid2 rule">
        <div class="stack">
          <small>{{ date }}</small>
          <h3>Soma {{ version }}</h3>
        </div>
        <div class="stack">
          <div v-for="(item, i) in items" :key="i">
            <h4>{{ tr(['新增|Added', '改进|Improved', '修复|Fixed', '已知问题|Known issues'][i]) }}</h4>
            <p>{{ tr(item) }}</p>
          </div>
        </div>
      </article></template
    >
  </div>
</template>
