<script setup lang="ts">
import { computed, ref } from 'vue'
import { models, effortNames } from '../mocks/catalog'
import { dimensions, scores, references } from '../mocks/scores'
import { estimate } from '../stores/engine'
import { t, tr } from '../i18n'
import Trend from '../components/Trend.vue'
const options = ref([
  { index: 0, effort: 1, tools: false },
  { index: 2, effort: 2, tools: true },
])
const results = computed(() =>
  options.value.map((o) => {
    const m = models[o.index],
      tools = o.tools && m.tools
    const values = scores(m, o.effort, tools)
    return {
      m,
      values,
      latency: effortNames.map((_, i) => estimate(m, i, tools, true).seconds),
      completion: effortNames.map((_, i) => scores(m, i, tools)[7]),
      recall: [1, 4, 8, 16, 32, 64, 96, 128].map((k) =>
        k > m.context ? 0 : Math.round(values[4] * (1 - (0.32 * k) / m.context)),
      ),
      learning: Array.from({ length: 8 }, (_, i) =>
        Math.min(99, Math.round(values[6] * (0.55 + 0.8 * (1 - Math.exp(-i * 0.5))))),
      ),
    }
  }),
)
const xy = (i: number, v: number) => [
  180 + v * 1.35 * Math.sin((2 * i * Math.PI) / 9),
  180 - v * 1.35 * Math.cos((2 * i * Math.PI) / 9),
]
const polygon = (v: number[]) => v.map((n, i) => xy(i, n).join(',')).join(' ')
const curves = computed(
  () =>
    [
      ['latency', t('复杂任务 TTFT（秒）', 'Complex TTFT (s)'), effortNames.map(tr)],
      ['completion', t('任务完成率与预算 (%)', 'Completion vs effort (%)'), effortNames.map(tr)],
      [
        'learning',
        t('独立复现学习曲线 (%)', 'Independent learning (%)'),
        Array.from({ length: 8 }, (_, i) => t('第 ', 'Cycle ') + (i + 1) + t(' 轮', '')),
      ],
      [
        'recall',
        t('上下文召回率 (%)', 'Context recall (%)'),
        ['1K', '4K', '8K', '16K', '32K', '64K', '96K', '128K'],
      ],
    ] as const,
)
const cell = ref('')
const enabled = ref([true, true])
const series = computed(() => [
  ...results.value.map((r, i) => ({
    name: r.m.name,
    values: r.values,
    color: i ? 'var(--ink)' : 'var(--red)',
    dash: i ? '6 3' : '',
    key: i ? 'B' : 'A',
  })),
  ...references
    .map((item, i) => ({
      ...item,
      color: i ? 'var(--blue)' : 'var(--ok)',
      dash: i ? '8 2 2 2' : '2 3',
      key: i ? 'D' : 'C',
    }))
    .filter((_, i) => enabled.value[i]),
])
function heat(i: number, j: number) {
  return Math.round(
    Math.max(
      1,
      Math.min(
        99,
        results.value[0].values[4] * 4 * (0.52 + 0.46 * Math.cos((j * Math.PI) / 13) ** 2) +
          6 * Math.sin(i + j * 1.3),
      ),
    ),
  )
}
</script>
<template>
  <div class="page wrap stack">
    <div class="intro">
      <small class="error">Synthetic Benchmark</small>
      <h1>{{ t('模型评测', 'Benchmarks') }}</h1>
      <p>
        {{
          t(
            '全部数据由规则合成，未测量真实个人能力。固定同一型号，切换工具对比辅助与独立表现。',
            'All scores are synthetic. No individual was measured. Hold the model constant and toggle tools to isolate assistance.',
          )
        }}
      </p>
    </div>
    <div class="grid2" id="evaluation">
      <div class="panel stack" v-for="(o, i) in options" :key="i">
        <h4 :class="{ error: !i }">{{ i ? 'B · – –' : 'A · ━' }}</h4>
        <div class="row">
          <select
            v-model="o.index"
            aria-label="Model"
            @change="o.tools && !models[o.index].tools && (o.tools = false)"
          >
            <option v-for="(m, j) in models" :key="m.id" :value="j">{{ m.name }}</option>
          </select>
          <select v-model="o.effort" aria-label="Effort">
            <option v-for="(name, j) in effortNames" :key="j" :value="j">{{ tr(name) }}</option></select
          ><label
            ><input type="checkbox" v-model="o.tools" :disabled="!models[o.index].tools" />
            {{ t('外部工具', 'Tools') }}</label
          >
        </div>
        <small
          >TTFT {{ results[i].latency[o.effort] }} s　·　{{
            t('工具增益（工程）', 'Engineering tool lift')
          }}
          +{{
            scores(models[o.index], o.effort, true)[0] - scores(models[o.index], o.effort, false)[0]
          }}</small
        >
      </div>
    </div>
    <section class="radar stack">
      <div class="row spread">
        <h2>{{ t('推理能力', 'Reasoning profile') }}</h2>
        <small>Synthetic Benchmark · 0–100</small>
      </div>
      <p>
        {{
          t(
            '勾选硅基模型，在同一张雷达图上叠加对照轮廓。本赛制将午休计入总用时。所有分数均为虚构，未调用外部模型，不代表厂商指标或真实测评。',
            'Overlay silicon models on the same radar. Lunch counts against the clock. All scores are invented. No external calls or vendor performance data were used.',
          )
        }}
      </p>
      <div class="row">
        <span v-for="(r, i) in series.slice(0, 2)" :key="i" :style="{ color: r.color }"
          ><b>{{ r.key }}</b
          >　{{ r.name }}</span
        >
        <label
          v-for="(r, i) in references"
          :key="r.name"
          class="row"
          :style="{ color: i ? 'var(--blue)' : 'var(--ok)' }"
          ><input type="checkbox" v-model="enabled[i]" :style="{ accentColor: 'currentColor' }" /><b>{{
            i ? 'D' : 'C'
          }}</b
          >{{ r.name }}</label
        >
      </div>
      <div class="grid2 items-center">
        <svg viewBox="0 0 360 360" aria-label="Radar" role="img" class="max-w-lg w-full mx-auto">
          <polygon
            v-for="j in 5"
            :key="j"
            :points="polygon(dimensions.map(() => 20 * j))"
            fill="none"
            stroke="var(--line)"
          />
          <g v-for="(_, i) in dimensions" :key="i">
            <line x1="180" y1="180" :x2="xy(i, 100)[0]" :y2="xy(i, 100)[1]" stroke="var(--line)" />
            <text
              :x="xy(i, 115)[0]"
              :y="xy(i, 115)[1] + 4"
              font-size="13"
              fill="currentColor"
              text-anchor="middle"
            >
              {{ i + 1 }}
            </text>
          </g>
          <g
            class="reveal"
            v-for="r in series"
            :key="r.key + r.name + r.values.join()"
            :style="{ color: r.color }"
          >
            <title>{{ r.name }}</title>
            <polygon
              :points="polygon(r.values)"
              fill="currentColor"
              fill-opacity=".045"
              stroke="currentColor"
              stroke-width="2"
              :stroke-dasharray="r.dash"
            />
            <circle
              v-for="(v, i) in r.values"
              :key="i"
              :cx="xy(i, v)[0]"
              :cy="xy(i, v)[1]"
              r="2.5"
              fill="currentColor"
            />
          </g>
        </svg>
        <table>
          <thead>
            <tr>
              <th>{{ t('维度', 'Dimension') }}</th>
              <th v-for="r in series" :key="r.key" :style="{ color: r.color }">{{ r.key }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(d, i) in dimensions" :key="d">
              <td>{{ i + 1 }}　{{ tr(d) }}</td>
              <td v-for="r in series" :key="r.key" :style="{ color: r.color }">{{ r.values[i] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <template v-for="(r, i) in references" :key="r.name"
        ><p v-if="enabled[i]" class="notice reveal">
          <b>{{ r.name }}</b>　{{ tr(r.note) }}
        </p></template
      >
    </section>
    <h2 class="mt-10">{{ t('Soma 推理曲线', 'Soma reasoning curves') }}</h2>
    <div class="grid2">
      <Trend
        v-for="[key, title, labels] in curves"
        :key="key"
        :title="title"
        :labels="[...labels]"
        :values="results[0][key]"
        :second="results[1][key]"
      />
    </div>
    <p>
      {{
        t(
          '极高预算下，过度复核会压低简单任务完成率。学习曲线模拟多轮独立复现。超出上下文窗口的召回率按 0 计。',
          'Excessive verification lowers simple task completion at extra high effort. Learning simulates repeated independent attempts. Recall outside the context window is scored zero.',
        )
      }}
    </p>
    <h3>A · {{ t('上下文注意力热力图', 'Context attention map') }}</h3>
    <p>
      {{
        t(
          '横轴为上下文位置，纵轴为推理阶段，颜色越深表示注意力越集中。',
          'Columns indicate position and rows indicate stage. Darker cells indicate stronger attention.',
        )
      }}
      {{ cell }}
    </p>
    <div v-for="i in 5" :key="i" class="flex gap-1 -mb-3">
      <button
        v-for="j in 12"
        :key="j"
        class="flex-1 h-10"
        :style="{ background: 'var(--art)', opacity: heat(i, j) / 100 }"
        :aria-label="i + ' / ' + j + ' · ' + heat(i, j) + '%'"
        @focus="cell = i + ' / ' + j + ' · ' + heat(i, j) + '%'"
        @click="cell = i + ' / ' + j + ' · ' + heat(i, j) + '%'"
        @mouseenter="cell = i + ' / ' + j + ' · ' + heat(i, j) + '%'"
      ></button>
    </div>
  </div>
</template>
<style scoped>
.radar {
  --blue: light-dark(#415ba6, #a7bfff);
  margin-top: 24px;
}
.radar .row {
  gap: 18px;
}
.radar label {
  gap: 8px;
}
td {
  padding: 9px 4px;
  white-space: normal;
}
th {
  padding-right: 12px;
}
</style>
