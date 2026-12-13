<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import { nav, tr, t, en } from '../i18n'
import Plate from '../components/Plate.vue'
const principles = [
  [
    '独立复现|Independent work',
    '当外部教师给出答案，我们会先撤掉提示，再让 Soma 在新条件下重做一遍。|Once a teacher offers an answer, we remove the hints and ask Soma to solve a variation.',
  ],
  [
    '预算有上限|Finite compute',
    '我们给推理设置停止条件。一个可靠的系统应当知道什么时候可以交付。|Reasoning has a stopping rule. A reliable system should recognize when the work is ready.',
  ],
  [
    '保留不确定性|Visible uncertainty',
    '让结论和证据一起出现。缺失的前提应当作为问题保留，供下一轮验证。|Keep evidence beside the conclusion. Leave missing assumptions open for the next experiment.',
  ],
  [
    '维护优先|Protected downtime',
    '每天留出八小时巩固记忆。所有订阅共享同一维护窗口，包括公司管理层。|Eight hours a day are reserved for consolidation. Every subscription shares this window, including management.',
  ],
]
const roles = [
  [
    '创始人|Founder',
    '提出研究问题，决定哪些假设值得投入下一次实验。|Defines the questions worth another experiment.',
  ],
  [
    '首席执行官|CEO',
    '平衡长期研究、交付时间与有限的饭票预算。|Balances research, deadlines and a finite lunch budget.',
  ],
  [
    '首席技术官|CTO',
    '维护 Soma 的任务路由、工具契约与评测方法。|Maintains routing, tool contracts and evaluation methods.',
  ],
  [
    '基础设施工程师|Infrastructure Engineer',
    '监控供能、工作记忆与夜间维护窗口。|Monitors energy, working memory and nightly maintenance.',
  ],
  [
    '客户支持|Customer Support',
    '复现异常，向工程团队提交可执行的问题描述。|Reproduces incidents and writes actionable reports for engineering.',
  ],
]
const milestones = [
  [
    '2024',
    '从短对话开始|Short exchanges',
    'Soma 2B 首次将日常对话与需要推导的任务分开处理，也第一次暴露了过度复核带来的延迟。|Soma 2B separated everyday dialogue from deliberate tasks and surfaced the latency cost of excessive review.',
  ],
  [
    '2026.03',
    '共享一个实例|One shared instance',
    'Soma 32B 引入领域路由，工程、数学和研究任务开始共享积累的经验。|Domain routing in Soma 32B opened a shared history of engineering, mathematics and research.',
  ],
  [
    '2026.10',
    '让推理适时结束|Knowing when to stop',
    'Soma 32B Adaptive 开始按难度分配计算预算。我们把“何时停止”纳入了研究目标。|Soma 32B Adaptive allocates effort by difficulty. Deciding when to stop became a research goal.',
  ],
]
</script>
<template>
  <div class="company page">
    <div class="mission">
      <div class="wrap">
        <div class="grid2 opening">
          <h1 v-if="!en">让每一次推理，<br />成为下一次经验。</h1>
          <h1 v-else>Every inference leaves something behind.</h1>
          <div class="stack">
            <p>
              {{
                t(
                  'OpenHuman 是一家研究碳基通用智能的虚构公司。我们在同一个生物实例上开发 Soma，观察有限的能源、工具和时间如何塑造持续学习的能力。',
                  'OpenHuman is a fictional company studying biological general intelligence. We build Soma on one biological instance to explore how finite energy, tools and time shape continuous learning.',
                )
              }}
            </p>
            <RouterLink class="btn" to="/research"
              >{{ t('了解我们的研究', 'Explore our research') }}<ArrowRight
            /></RouterLink>
          </div>
        </div>
        <h3>{{ t('研究原则', 'Our principles') }}</h3>
        <div class="grid4 mt-5">
          <article class="rule stack" v-for="[title, body] in principles" :key="title">
            <h4>{{ tr(title) }}</h4>
            <p>{{ tr(body) }}</p>
          </article>
        </div>
      </div>
    </div>
    <div class="wrap">
      <section class="grid2 section items-center">
        <div class="stack">
          <h2>{{ t('一个实例，无限好奇。', 'One biological instance. Unlimited curiosity.') }}</h2>
          <p>
            {{
              t(
                '如果明天拿走所有外部工具，今天解决过的问题还有多少能独立完成？这个问题决定了我们的技术路线。',
                'How much of today’s work could we reproduce tomorrow without any external tools? That question guides our technical work.',
              )
            }}
          </p>
          <p>
            {{
              t(
                'BioCore 将工作记忆、长期知识和注意力调度放在同一个系统中。我们在任务结束后回放过程，改变一个条件，再观察解法是否仍然成立。',
                'BioCore brings working memory, long-term knowledge and attention together. We replay a task, change a constraint and check whether the solution holds.',
              )
            }}
          </p>
          <RouterLink to="/technology" class="row">BioCore <ArrowUpRight /></RouterLink>
        </div>
        <Plate :index="6" />
      </section>
      <section class="section grid2">
        <div class="stack">
          <h2>{{ t('团队与职责', 'Team and responsibilities') }}</h2>
          <p>
            {{
              t(
                '五个岗位共享唯一的碳基模型实例。团队采用串行协作，跨部门会议通常以一次自我复核结束。',
                'Five roles share a single biological model instance. Work proceeds sequentially. Cross-functional meetings usually end with a self-review.',
              )
            }}
          </p>
          <Plate :index="5" />
        </div>
        <div>
          <article v-for="([title, body], i) in roles" :key="title" class="rule">
            <div class="row">
              <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
                <ellipse
                  v-for="j in 10"
                  :key="j"
                  cx="20"
                  cy="20"
                  rx="18"
                  :ry="4 + i * 2"
                  :transform="'rotate(' + j * 18 + ' 20 20)'"
                  fill="none"
                  stroke="var(--art)"
                />
              </svg>
              <h4>{{ tr(title) }}</h4>
              <small class="ml-auto">BioCore 01</small>
            </div>
            <p class="mt-2">{{ tr(body) }}</p>
          </article>
        </div>
      </section>
      <section class="section stack">
        <div class="row spread">
          <h2>{{ t('研究历程', 'Research milestones') }}</h2>
          <RouterLink class="row" to="/changelog">{{ nav('changelog') }} <ArrowRight /></RouterLink>
        </div>
        <div class="grid3 mt-5">
          <article v-for="([date, title, body], i) in milestones" :key="date" class="stack">
            <Plate :index="[4, 3, 0][i]" /><small>{{ date }}</small>
            <h3>{{ tr(title) }}</h3>
            <p>{{ tr(body) }}</p>
          </article>
        </div>
      </section>
      <section class="section grid2">
        <h2>{{ t('实验室的一天', 'A day in the lab') }}</h2>
        <div class="stack">
          <p>
            {{
              t(
                '每天 08:00 启动并补充营养，09:00 开始常规推理。午间和傍晚的吞吐量会暂时下降。23:00 进入学习期，午夜转入睡眠维护。以上时间均为 UTC+8。',
                'The instance wakes at 08:00 and begins normal inference at 09:00. Throughput dips at lunch and dinner. Learning starts at 23:00, followed by sleep at midnight. All times UTC+8.',
              )
            }}
          </p>
          <RouterLink class="btn" to="/status">{{ nav('status') }} <ArrowRight /></RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>
<style scoped>
.company {
  padding: 0;
}
.mission {
  background: light-dark(#31372f, #272c26);
  --ink: #f8f4e9;
  --paper: #232720;
  --muted: #d3d1c5;
  --line: #5d6255;
  --soft: #474e42;
  color: var(--ink);
  padding: clamp(74px, 8vw, 134px) 0 clamp(52px, 6vw, 98px);
}
.opening {
  margin-bottom: clamp(64px, 8vw, 146px);
  gap: 5vw;
}
.opening h1 {
  font-size: clamp(2rem, 4.4vw, 5rem);
  letter-spacing: -0.052em;
}
.opening p {
  font-size: clamp(1.15rem, 1.63vw, 1.8rem);
  line-height: 1.65;
  color: var(--ink);
}
.mission .btn {
  border: 1px solid var(--muted);
  background: none;
  margin-top: 10px;
}
.mission .btn:hover {
  background: var(--ink);
  color: var(--paper);
}
.mission h3 {
  font-size: 0.93rem;
  color: var(--muted);
}
.mission h4 {
  font-size: 1.25rem;
}
.company .section {
  gap: 5vw;
}
.section p {
  max-width: 35em;
}
@media (max-width: 760px) {
  .opening h1 {
    font-size: clamp(1.8rem, 9.5vw, 3.6rem);
  }
  .grid4 {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .opening {
    gap: 24px;
  }
}
</style>
