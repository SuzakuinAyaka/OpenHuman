<script setup lang="ts">
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Network,
  Zap,
  RefreshCw,
  Layers,
} from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import { t, tr, nav, en } from '../i18n'
import Plate from '../components/Plate.vue'
import Brain from '../components/Brain.vue'
import { models, agents } from '../mocks/catalog'
import { scores, dimensions } from '../mocks/scores'
const Code = defineAsyncComponent(() => import('../components/Code.vue'))
const facts = [
  [Network, '860 亿|86 billion', '生物神经元|Biological neurons'],
  [Zap, '20 W', '核心功耗|Core power'],
  [RefreshCw, '持续学习|Lifelong', '原生在线学习|Native online learning'],
  [Layers, '1', '碳基实例|Biological instance'],
] as const
</script>
<template>
  <div class="wrap home">
    <section class="hero">
      <div class="copy">
        <RouterLink class="release" to="/models/openhuman-32b"
          ><span class="burst"></span>{{ t('Soma 32B 现已发布', 'Introducing Soma 32B') }}<ChevronRight
        /></RouterLink>
        <h1 v-if="!en">下一代智能，<br />源于生物。</h1>
        <h1 v-else lang="en">The next generation of intelligence is biological.</h1>
        <p>
          {{
            t(
              '由生物神经网络驱动，具备持续学习与工具增强能力的新一代通用智能。',
              'A continuously learning, tool-augmented intelligence powered by biological neural networks.',
            )
          }}
        </p>
        <div class="row">
          <RouterLink to="/playground" class="btn primary"
            >{{ t('体验 Playground', 'Try Playground') }} <ArrowUpRight
          /></RouterLink>
          <RouterLink to="/docs" class="btn outline-btn"
            ><BookOpen />{{ t('阅读文档', 'Read docs') }}</RouterLink
          >
        </div>
      </div>
      <Brain />
    </section>
    <div class="facts grid4">
      <div v-for="[icon, value, label] in facts" :key="value">
        <component :is="icon" />
        <div>
          <strong>{{ tr(value) }}</strong><small>{{ tr(label) }}</small>
        </div>
      </div>
    </div>
    <section class="section grid2">
      <Plate :index="3" />
      <div class="stack justify-center">
        <h2>BioCore</h2>
        <small>Intelligence, biologically engineered.</small>
        <h3>
          {{
            t(
              '20 瓦的智能，每天 8 小时计划维护。',
              '20 watts of intelligence. Eight hours of scheduled maintenance.',
            )
          }}
        </h3>
        <p>
          {{
            t(
              '记忆与计算分布在同一个生物神经网络中。BioCore 在任务之间切换注意力，在睡眠期间巩固经验，无需导出权重。',
              'Memory and computation share a biological network. BioCore shifts attention between tasks and consolidates experience during sleep, without exporting weights.',
            )
          }}
        </p>
        <RouterLink to="/technology" class="row"
          >{{ t('探索技术架构', 'Explore the architecture') }} <ArrowRight
        /></RouterLink>
      </div>
    </section>
    <section class="section">
      <div class="row spread mb-8">
        <h2>{{ t('一个实例，多种推理模式', 'One instance, many modes') }}</h2>
        <RouterLink to="/models" class="row">{{ t('比较模型', 'Compare models') }} <ArrowRight /></RouterLink>
      </div>
      <p class="section-lead">
        {{
          t(
            'Soma 32B 把任务分给不同的领域路径。提取一份会议纪要时，Flash 会尽早交付。审查一次涉及多个服务的改动时，Thinking 会给验证环节留出更多时间。',
            'Soma 32B routes work by domain. Flash delivers meeting notes quickly. For a change spanning several services, Thinking reserves more time for verification.',
          )
        }}
      </p>
      <RouterLink v-for="m in models.slice(0, 5)" :key="m.id" :to="'/models/' + m.id" class="rule row spread"
        ><h3>{{ m.name }}</h3>
        <p>{{ tr(m.ability) }}</p>
        <ArrowUpRight
      /></RouterLink>
    </section>
    <section class="section">
      <div class="row spread mb-8">
        <h2>{{ t('专用智能体', 'Specialist agents') }}</h2>
        <RouterLink to="/agents" class="row">{{ nav('agents') }} <ArrowRight /></RouterLink>
      </div>
      <p class="section-lead">
        {{
          t(
            '从一条模糊的需求到可检查的交付物。让 Research 梳理证据，Code 提出实现，Review 找出遗漏的边界条件。三次交接，共用一份工作记忆。',
            'Turn a rough brief into something you can verify. Research maps the evidence, Code proposes an implementation and Review checks the edge cases. Three handoffs share one working memory.',
          )
        }}
      </p>
      <div class="grid4">
        <RouterLink
          v-for="a in agents"
          :key="a.name"
          :to="'/agents/' + a.name.toLowerCase()"
          class="stack rule"
          ><Plate :index="a.art" />
          <h4 class="row spread">Human {{ a.name }} <ArrowUpRight /></h4>
          <p>{{ tr(a.desc) }}</p></RouterLink
        >
      </div>
    </section>
    <section class="section grid2">
      <div class="stack">
        <h2>{{ nav('benchmarks') }}</h2>
        <small>Soma 32B · Synthetic Benchmark</small>
        <p class="max-w-md">
          {{
            t(
              '在相同预算下分别关闭和启用工具，观察任务完成率与独立解题能力之间的距离。',
              'Hold the budget constant and toggle tools to see the gap between task completion and independent problem solving.',
            )
          }}
        </p>
        <RouterLink to="/benchmarks" class="row"
          >{{ t('查看评测方法', 'Explore evaluation') }} <ArrowRight
        /></RouterLink>
      </div>
      <div>
        <div v-for="(d, i) in dimensions.slice(0, 4)" :key="d" class="row rule spread">
          {{ tr(d) }}<progress :value="scores(models[0], 1, false)[i]" max="100" />{{
            scores(models[0], 1, false)[i]
          }}
        </div>
      </div>
    </section>
    <section class="section grid2">
      <div class="stack">
        <h2>{{ t('接入 OpenHuman', 'Build with OpenHuman') }}</h2>
        <p>
          {{
            t(
              '通过兼容 OpenAI 的模拟接口，调整推理预算、注意力优先级和单次营养开销，观察每个选择对延迟和费用的影响。',
              'Use the simulated OpenAI-compatible API to explore how reasoning effort, attention priority and nutrition limits affect latency and cost.',
            )
          }}
        </p>
        <div class="row">
          <RouterLink class="btn primary" to="/docs">{{ nav('docs') }}</RouterLink><RouterLink
            class="btn"
            to="/pricing"
            >{{ nav('pricing') }}</RouterLink
          >
        </div>
      </div>
      <Code />
    </section>
  </div>
</template>
<style scoped>
.hero {
  display: grid;
  grid-template-columns: 45% 58%;
  align-items: center;
  min-height: clamp(550px, 45.5vw, 745px);
  padding-block: 24px 36px;
}
.copy {
  z-index: 1;
  padding-left: 1%;
}
.release {
  font-weight: 560;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.92rem;
  margin-bottom: 32px;
}
.burst {
  width: 18px;
  height: 18px;
  background: repeating-conic-gradient(var(--art) 0deg 12deg, transparent 12deg 30deg);
  border-radius: 50%;
  position: relative;
}
.burst:after {
  content: '';
  position: absolute;
  background: var(--art);
  inset: 32%;
  border-radius: 50%;
}
h1 {
  font-size: clamp(58px, 5.68vw, 92px);
  font-family: 'Noto Serif SC Variable', serif;
  letter-spacing: -0.035em;
  font-weight: 580;
  line-height: 1.25;
}
h1[lang] {
  font-family: 'Source Serif 4 Variable', serif;
  font-weight: 480;
  font-size: clamp(48px, 4.6vw, 74px);
  line-height: 1.08;
}
.copy p {
  font-size: clamp(17px, 1.41vw, 22px);
  max-width: 22em;
  line-height: 1.76;
  margin: 25px 0 34px;
  text-wrap: balance;
}
.hero .btn {
  padding: 12px 21px;
  font-size: 1rem;
  gap: 12px;
  min-height: 49px;
}
.facts {
  border-block: 1px solid var(--line);
  gap: 0;
  padding: 37px 0;
}
.facts > div {
  display: flex;
  gap: 21px;
  align-items: center;
  justify-content: center;
  border-right: 1px solid var(--line);
}
.facts > div:last-child {
  border: none;
}
.facts strong {
  font-size: clamp(22px, 2.1vw, 34px);
  letter-spacing: -0.04em;
  line-height: 1.2;
  font-weight: 620;
}
.facts small {
  display: block;
  margin-top: 5px;
  font-size: 0.92rem;
}
.facts svg.lucide {
  font-size: 1.75rem;
  stroke-width: 1.3;
}
@media (max-width: 1100px) {
  .hero {
    min-height: 500px;
  }
  .facts {
    row-gap: 32px;
  }
  .facts > div:nth-child(2) {
    border: 0;
  }
  .copy p {
    max-width: 19em;
  }
  .hero .btn {
    padding: 10px 14px;
  }
}
@media (max-width: 820px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 54px 0 22px;
    gap: 15px;
  }
  .copy {
    padding: 0;
  }
  .copy p {
    max-width: 26em;
    margin: 20px 0 26px;
  }
  .release {
    margin-bottom: 25px;
  }
  h1 {
    font-size: clamp(47px, 12.8vw, 72px);
  }
  h1[lang] {
    font-size: clamp(40px, 10.5vw, 63px);
  }
  .hero .btn {
    font-size: 0.91rem;
    gap: 7px;
    min-height: 45px;
  }
  .facts > div {
    gap: 12px;
  }
  .facts svg.lucide {
    font-size: 1.2rem;
  }
  .facts small {
    font-size: 0.8rem;
  }
  .facts {
    padding-block: 26px;
  }
  .brain {
    max-width: 560px;
    margin: auto;
  }
}
@media (max-width: 380px) {
  .hero .btn {
    font-size: 0.83rem;
    padding: 8px;
  }
  .facts strong {
    font-size: 18px;
  }
}
</style>
