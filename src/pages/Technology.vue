<script setup lang="ts">
import { ref } from 'vue'
import { db, mode, model, state } from '../stores/account'
import { bio } from '../mocks/runtime'
import { specs, modes } from '../mocks/catalog'
import { tr, t, stateName } from '../i18n'
const active = ref(0)
const layers = [
  [
    '任务路由|Routing',
    '注意力根据原始目标、兴趣与任务难度选择领域路径。|Attention selects a path based on goals, interest and difficulty.',
  ],
  [
    '领域专家|Experts',
    'MoE-like 是分工类比。数学与工程任务按需激活不同知识组合。|MoE-like describes specialization. Math and engineering activate different knowledge combinations.',
  ],
  [
    '存算融合|Memory',
    '工作记忆维持任务现场，长期记忆保存可复用知识。计算与存储分布在网络中。|Working memory holds the task. Long-term memory stores reusable knowledge. Computation and storage are distributed.',
  ],
  [
    '外部工具|Tools',
    '外部模型和文档扩展可访问知识，工具返回结果需要独立核对。|Models and documents expand access. Tool results require independent checks.',
  ],
  [
    '持续学习|Learning',
    '复盘任务并在睡眠阶段巩固关联，下次相同请求可命中记忆。|Review tasks and consolidate associations in sleep. Repeated prompts can hit memory.',
  ],
  [
    '能源管理|Energy',
    '进食时降低吞吐量。每晚预留八小时维护，所有推理策略共享能源。|Throughput drops during refueling. All policies share energy and eight hours of nightly maintenance.',
  ],
]
const point = (i: number) => [
  300 + 201 * Math.sin((i * Math.PI) / 3),
  183 - 138 * Math.cos((i * Math.PI) / 3),
]
</script>
<template>
  <div class="wrap page">
    <div class="intro">
      <h1>BioCore</h1>
      <p>
        {{
          t(
            '分布式生物神经网络。以下拓扑是工程类比，并非人脑结构模型。',
            'A distributed biological network. This topology is an engineering analogy, not a model of brain anatomy.',
          )
        }}
      </p>
    </div>
    <div class="grid2 items-center">
      <svg viewBox="0 0 600 366" role="img" aria-label="BioCore topology">
        <g
          v-for="(_, i) in layers"
          :key="i"
          :stroke="active === i ? 'var(--art)' : 'var(--line)'"
          fill="none"
        >
          <path v-for="j in 6" :key="j" :d="'M' + point(i).join(' ') + 'Q300 183 ' + point(j).join(' ')" />
        </g>
        <g v-for="(layer, i) in layers" :key="i" @click="active = i" class="cursor-pointer">
          <rect
            :x="point(i)[0] - 75"
            :y="point(i)[1] - 27"
            width="150"
            height="54"
            rx="8"
            :fill="active === i ? 'var(--ink)' : 'var(--soft)'"
          />
          <text
            :x="point(i)[0]"
            :y="point(i)[1] + 7"
            text-anchor="middle"
            font-size="21"
            :fill="active === i ? 'var(--paper)' : 'var(--ink)'"
          >
            {{ tr(layer[0]) }}
          </text>
        </g>
        <circle cx="300" cy="183" r="58" fill="var(--paper)" stroke="var(--art)" />
        <text x="300" y="190" text-anchor="middle" font-size="21" fill="currentColor">BioCore</text>
      </svg>
      <div class="stack">
        <div class="row">
          <button
            class="btn"
            v-for="(l, i) in layers"
            :key="i"
            :aria-pressed="active === i"
            @click="active = i"
          >
            {{ tr(l[0]) }}
          </button>
        </div>
        <p class="reveal" :key="active">{{ tr(layers[active][1]) }}</p>
      </div>
    </div>
    <section class="section mt-12 stack">
      <div class="row spread">
        <h2>{{ t('运行模式', 'Operating mode') }}</h2>
        <div class="row">
          <button
            v-for="(m, i) in modes"
            :key="m.name"
            class="btn"
            :aria-pressed="db.mode === i"
            @click="db.mode = i"
          >
            {{ m.name }}
          </button>
        </div>
      </div>
      <div class="grid4">
        <div
          class="panel stack"
          v-for="[k, v] of [
            ['标称功耗|Nominal power', mode.watts + ' W'],
            ['认知资源|Allocation', mode.load + '%'],
            [
              '模拟吞吐|Throughput',
              (bio.blocked ? 0 : Math.round((model.speed * mode.speed) / bio.factor)) + ' tok/s',
            ],
            ['运行状态|Runtime', stateName(state) + ' · ' + tr(mode.label)],
          ]"
          :key="k"
        >
          <small>{{ tr(k) }}</small>
          <h3>{{ v }}</h3>
        </div>
      </div>
      <p>
        {{ model.name }} ·
        {{
          t(
            '切换模式会改变后续请求的速度，维护时间不变。',
            'Mode changes affect future requests. Maintenance is unchanged.',
          )
        }}
      </p>
    </section>
    <h2 class="mb-5">{{ t('平台规格', 'Platform specifications') }}</h2>
    <div class="rule row spread" v-for="[k, v] of specs" :key="k">
      {{ tr(k) }}<b>{{ tr(v) }}</b>
    </div>
    <p class="notice">
      {{
        t(
          '20 W 与约 860 亿神经元是人脑科普中的近似量级。其余规格及模型参数为虚构产品设定，不用于衡量个人认知能力。',
          '20 W and roughly 86 billion neurons are approximate reference figures for the human brain. Other specifications and model sizes are fictional and do not measure individual cognition.',
        )
      }}
    </p>
    <div class="row small mt-4">
      <a href="https://pubmed.ncbi.nlm.nih.gov/19226510/" class="underline">{{
        t('神经元数量研究', 'Neuron count study')
      }}</a><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13780287/" class="underline">{{
        t('代谢功耗估算', 'Metabolic power estimates')
      }}</a>
    </div>
  </div>
</template>
