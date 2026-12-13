<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowUpRight, ArrowRight } from '@lucide/vue'
import { models, agents, type Model } from '../mocks/catalog'
import { tr, t, nav, tickets } from '../i18n'
import { advice, useCases } from '../content/guidance'
import Plate from '../components/Plate.vue'
import Code from '../components/Code.vue'
const route = useRoute(),
  isModel = route.path.startsWith('/models')
const m = isModel ? models.find((x) => x.id === route.params.id) : undefined
const a = !isModel ? agents.find((x) => x.name.toLowerCase() === route.params.id) : undefined
const size = ref(''),
  filter = ref(''),
  compare = ref(Boolean(route.query.compare))
const visible = computed(() =>
  models.filter((x) => (!size.value || x.size === size.value) && (!filter.value || x.mode === filter.value)),
)
function specs(x: Model) {
  return {
    'Model ID': x.id,
    '规模|Size': x.size,
    '推理模式|Mode': x.mode,
    TTFT: x.ttft + ' s',
    '速度|Speed': x.speed + ' tok/s',
    '上下文|Context': x.context + 'K',
    '工具|Tools': x.tools ? '支持|Yes' : '不支持|No',
    '千 Token 成本|Cost per 1K tokens': x.cost + ' ' + tickets(),
    '发布时间|Released': x.date,
    '维护状态|Status': x.status,
  }
}
</script>
<template>
  <div class="wrap page">
    <template v-if="m || a">
      <div class="intro stack">
        <RouterLink :to="m ? '/models' : '/agents'">← {{ nav(m ? 'models' : 'agents') }}</RouterLink>
        <h1>{{ m?.name || 'Human ' + a?.name }}</h1>
        <p>{{ tr(m?.ability || a!.desc) }}</p>
        <RouterLink
          class="btn primary"
          :to="{ path: '/playground', query: m ? { model: m.id } : { agent: a?.name } }"
          >{{ t('在 Playground 中体验', 'Open in Playground') }}<ArrowUpRight
        /></RouterLink>
      </div>
      <div v-if="m" class="grid2 rule mb-8">
        <div class="stack">
          <h3>{{ tr(advice[m.mode][0]) }}</h3>
          <p class="selectable">{{ tr(advice[m.mode][1]) }}</p>
        </div>
        <div class="stack">
          <h3>{{ t('推荐用法', 'Recommended use') }}</h3>
          <p class="selectable">{{ tr(advice[m.mode][2]) }}</p>
        </div>
      </div>
      <div v-if="a" class="grid2 rule mb-8">
        <div class="stack">
          <h3>{{ t('开始前准备', 'Before you start') }}</h3>
          <p class="selectable">{{ tr(useCases[agents.indexOf(a)][0]) }}</p>
        </div>
        <div class="stack">
          <h3>{{ t('如何验收', 'Checking the result') }}</h3>
          <p class="selectable">{{ tr(useCases[agents.indexOf(a)][1]) }}</p>
        </div>
      </div>
      <div class="grid2">
        <section class="stack">
          <template v-if="m"
            ><h3>Model Card</h3>
            <div v-for="(v, k) in specs(m)" :key="k" class="row spread border-b border-current/15 pb-3">
              <span class="muted">{{ tr(k) }}</span>{{ tr(v) }}
            </div></template
          >
          <template v-if="a"
            ><Plate :index="a.art" />
            <h3>{{ t('典型任务', 'Sample task') }}</h3>
            <strong>{{ tr(a.input) }}</strong>
            <p>{{ tr(a.output) }}</p>
            <div class="row notice">
              <template v-for="(step, i) in tr(a.flow).split(' → ')" :key="step"
                ><ArrowRight v-if="i" /><b>{{ step }}</b></template
              >
            </div>
            <h4>{{ t('可用工具', 'Available tools') }}</h4>
            {{ a.tools }}</template
          >
        </section>
        <section class="stack">
          <h3>{{ t('已知限制', 'Limitations') }}</h3>
          <p>{{ tr(m?.limit || a!.limit) }}</p>
          <h3>{{ t('模拟 API 接入', 'Mock API integration') }}</h3>
          <Code :model="m?.id" :agent="a?.name" />
        </section>
      </div>
    </template>
    <template v-else-if="isModel">
      <div class="intro">
        <h1>{{ t('模型中心', 'Models') }}</h1>
        <p>
          {{
            t(
              '所有型号共享一个 BioCore 实例。参数规模与性能均为虚构设定，不代表人脑参数或认知能力。',
              'All models share one BioCore. Sizes and performance are fictional, not measures of brain parameters or cognition.',
            )
          }}
        </p>
      </div>
      <div class="row spread mb-7">
        <div class="row">
          <select v-model="size" aria-label="Series">
            <option value="">{{ t('全部系列', 'All series') }}</option>
            <option>32B</option>
            <option>2B</option></select
          ><select v-model="filter" aria-label="Mode">
            <option value="">{{ t('全部模式', 'All modes') }}</option>
            <option v-for="v in new Set(models.map((x) => x.mode))" :key="v">{{ v }}</option>
          </select>
        </div>
        <button class="btn" @click="compare = !compare">
          {{ compare ? t('卡片视图', 'Card view') : t('参数对比', 'Compare specs') }}
        </button>
      </div>
      <p v-if="!visible.length">{{ t('没有匹配型号，请调整筛选。', 'No matches. Change the filters.') }}</p>
      <div v-else-if="compare" class="table catalog-list">
        <table>
          <thead>
            <tr>
              <th>{{ t('规格', 'Specs') }}</th>
              <th v-for="x in visible" :key="x.id">
                <RouterLink :to="'/models/' + x.id">{{ x.name }} ↗</RouterLink>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(_, k) in specs(models[0])" :key="k">
              <th>{{ tr(k) }}</th>
              <td v-for="x in visible" :key="x.id">{{ tr(specs(x)[k]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="grid3 catalog-list" :key="size + filter">
        <RouterLink v-for="x in visible" :key="x.id" :to="'/models/' + x.id" class="panel stack"
          ><Plate :index="models.indexOf(x)" /><small>{{ tr(x.status) }}　{{ x.date }}</small>
          <h3 class="row spread">{{ x.name }}<ArrowUpRight /></h3>
          <p>{{ tr(x.ability) }}</p>
          <code>{{ x.id }}</code>
          <div class="row spread mt-auto">
            <span>TTFT {{ x.ttft }}s</span>{{ x.speed }} tok/s <span>{{ x.context }}K</span>
          </div></RouterLink
        >
      </div>
    </template>
    <template v-else
      ><div class="intro">
        <h1>{{ t('智能体', 'Agents') }}</h1>
        <p>
          {{
            t(
              '从第一行代码到最终验收，将领域工具交给同一个碳基实例。',
              'From the first line of code to final review, one biological instance works across specialist tools.',
            )
          }}
        </p>
      </div>
      <div class="grid4">
        <RouterLink
          v-for="x in agents"
          :key="x.name"
          :to="'/agents/' + x.name.toLowerCase()"
          class="rule stack"
          ><Plate :index="x.art" />
          <h3 class="row spread">Human {{ x.name }} <ArrowRight /></h3>
          <p>{{ tr(x.desc) }}</p></RouterLink
        >
      </div></template
    >
  </div>
</template>
