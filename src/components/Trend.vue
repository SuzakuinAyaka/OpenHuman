<script setup lang="ts">
import { computed, ref } from 'vue'
const props = defineProps<{
  labels: string[]
  values: number[]
  second?: number[]
  title: string
  bar?: boolean
}>()
const index = ref(0)
const max = computed(() => Math.max(1, ...props.values, ...(props.second || [])))
const x = (i: number) => 20 + ((i + 0.5) * 480) / props.values.length
const y = (v: number) => 165 - (v / max.value) * 138
function hover(e: PointerEvent) {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  index.value = Math.max(
    0,
    Math.min(
      props.values.length - 1,
      Math.floor(((((e.clientX - r.left) / r.width) * 520 - 20) / 480) * props.values.length),
    ),
  )
}
const idx = computed(() => Math.min(index.value, props.values.length - 1))
</script>
<template>
  <figure class="panel stack">
    <figcaption class="row spread">
      <h4>{{ title }}</h4>
      <small
        >{{ labels[idx] }}　<b>{{ values[idx] }}</b
        ><span v-if="second"> / {{ second[idx] }}</span></small
      >
    </figcaption>
    <svg
      viewBox="0 0 520 190"
      role="img"
      :aria-label="title"
      @pointermove="hover"
      @pointerdown="hover"
      preserveAspectRatio="none"
    >
      <path
        v-for="i in 4"
        :key="i"
        :d="'M20 ' + (165 - (i - 1) * 46) + 'h480'"
        stroke="var(--line)"
        fill="none"
      />
      <template v-if="bar">
        <rect
          v-for="(v, i) in values"
          :key="i"
          :x="x(i) - 140 / values.length"
          :y="y(v)"
          :height="165 - y(v)"
          :width="280 / values.length"
          :fill="i === idx ? 'var(--ink)' : 'var(--art)'"
        />
      </template>
      <template v-else>
        <g
          v-for="(series, j) in second ? [values, second] : [values]"
          :key="j"
          :style="{ color: j ? 'var(--muted)' : 'var(--art)' }"
        >
          <polyline
            :points="series.map((v, i) => x(i) + ',' + y(v)).join(' ')"
            stroke="currentColor"
            :stroke-dasharray="j ? '6 4' : ''"
            fill="none"
            stroke-width="3"
          />
          <circle :cx="x(idx)" :cy="y(series[idx])" r="5" fill="currentColor" />
        </g>
      </template>
    </svg>
    <div class="row spread">
      <small>{{ labels[0] }}</small><input
        class="flex-1"
        type="range"
        :aria-label="title"
        min="0"
        :max="values.length - 1"
        v-model.number="index"
      /><small>{{ labels.at(-1) }}</small>
    </div>
  </figure>
</template>
<style scoped>
svg {
  width: 100%;
  height: 162px;
}
b {
  color: var(--red);
}
</style>
