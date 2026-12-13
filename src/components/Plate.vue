<script setup lang="ts">
import { useId, computed } from 'vue'
const props = defineProps<{ index: number }>()
const id = useId()
const scene = computed(() => props.index % 8)
const paper = ['#e9ded0', '#e2c473', '#bccdc1', '#222928', '#d9d0bd', '#dbd1c1', '#a2bbc7', '#f3d4b8']
const { cos, sin, PI } = Math
const orbit = (n: number, r: number) => [240 + r * cos((n * PI) / 90), 155 + r * sin((n * PI) / 90)]
</script>
<template>
  <svg
    class="plate"
    viewBox="0 0 480 280"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <pattern :id="id + 'grid'" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M14 0H0V14" fill="none" stroke="#2f3127" opacity=".5" stroke-width=".8" />
      </pattern>
      <pattern
        :id="id + 'line'"
        width="4"
        height="4"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(24)"
      >
        <path d="M0 0V5" stroke="#1a2829" stroke-width="2" />
      </pattern>
      <filter :id="id + 'grain'" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <clipPath :id="id + 'disk'"><circle cx="240" cy="155" r="131" /></clipPath>
    </defs>
    <rect width="480" height="280" :fill="paper[scene]" />
    <g v-if="scene === 0">
      <path fill="#b9492d" d="M0 0H172V280H0Z" />
      <rect x="354" width="126" height="280" :fill="'url(#' + id + 'grid)'" />
      <circle cx="240" cy="155" r="131" fill="#efe8d9" />
      <g :clip-path="'url(#' + id + 'disk)'">
        <path
          v-for="i in 100"
          :key="i"
          :d="'M65 ' + i * 3 + ' Q146 ' + (i * 3 - 160) + ' 233 ' + (i * 2 + 60) + ' T432 ' + (i * 3 - 10)"
          stroke="#272619"
          fill="none"
          :stroke-width="0.35 + i * 0.012"
        />
      </g>
      <path d="M0 225H480 M173 0V280 M354 0V280" stroke="#2c2f28" stroke-width=".8" />
      <circle cx="354" cy="65" r="19" fill="#1a2923" />
    </g>
    <g v-else-if="scene === 1">
      <path fill="#f3eede" d="M0 0H290V280H0Z" />
      <rect width="94" height="280" :fill="'url(#' + id + 'grid)'" />
      <g transform="translate(0 90)">
        <circle
          v-for="r in [46, 57, 58, 98, 117, 120, 133, 167, 169, 194, 197]"
          :key="r"
          cx="240"
          cy="155"
          :r="r"
          stroke="#2e2c20"
          stroke-width="1.4"
          fill="none"
        />
        <path
          v-for="i in 180"
          :key="i"
          :d="'M' + orbit(i, i % 5 ? 180 : 169).join(' ') + ' L' + orbit(i, 194).join(' ')"
          stroke="#222526"
        />
        <path
          v-for="i in 36"
          :key="'r' + i"
          :d="'M' + orbit(i * 5, 58).join(' ') + ' L' + orbit(i * 5, 166).join(' ')"
          stroke="#222526"
          stroke-width=".7"
        />
        <circle
          v-for="i in 12"
          :key="'n' + i"
          :cx="orbit(i * 15, 148)[0]"
          :cy="orbit(i * 15, 148)[1]"
          r="5"
          fill="#252727"
        />
        <path d="M230 250L344 1L255 235Z" fill="#aa3923" />
      </g>
    </g>
    <g v-else-if="scene === 2">
      <rect width="157" height="280" fill="#375f87" />
      <circle cx="383" cy="57" r="83" fill="#f6eed9" />
      <path d="M0 250L152 116L199 154L261 89L349 155L477 119V280H0Z" fill="#687969" />
      <path d="M0 266Q110 93 245 209T480 139V280H0Z" fill="#202f32" />
      <path
        v-for="i in 44"
        :key="i"
        :d="
          'M-20 ' +
          (i * 4 + 134) +
          'C108 ' +
          (i * 1.5 + 29) +
          ' 226 ' +
          (i * 4 + 220) +
          ' 500 ' +
          (i * 2 + 90)
        "
        fill="none"
        stroke="#edebe1"
        stroke-width=".85"
      />
      <path d="M0 0H87V154H0ZM365 188H480V280H365Z" :fill="'url(#' + id + 'grid)'" />
    </g>
    <g v-else-if="scene === 3">
      <rect width="106" height="280" fill="#70a786" />
      <rect x="412" width="68" height="280" fill="#86847e" />
      <g transform="translate(250 147)">
        <ellipse
          v-for="i in 102"
          :key="i"
          :transform="'rotate(' + i * 9 + ')'"
          :cx="Math.exp(i * 0.032) * 3.5"
          cy="0"
          :rx="Math.exp(i * 0.032) * 4.2"
          :ry="Math.exp(i * 0.032) * 2.45"
          fill="#edeae1"
          fill-opacity=".031"
          stroke="#f5f3eb"
          :stroke-opacity="i % 3 === 0 ? 0.9 : 0.26"
          stroke-width="1.4"
        />
      </g>
    </g>
    <g v-else-if="scene === 4">
      <rect width="480" height="280" :fill="'url(#' + id + 'grid)'" />
      <path d="M0 0H126V280H0Z" fill="#e5b6a0" />
      <path
        d="M28 192L165 34L289 252L460 20M120 293L395 70L55 134L491 231M169 0L362 312M67 251L360 19"
        fill="none"
        stroke="#574f3a"
        stroke-width="1.8"
      />
      <circle
        v-for="([x, y], i) in [
          [165, 34],
          [289, 252],
          [395, 70],
          [55, 134],
          [241, 163],
          [127, 245],
          [369, 204],
        ]"
        :key="i"
        :cx="x"
        :cy="y"
        :r="i === 4 ? 37 : 16"
        :fill="i === 4 ? '#af4b2b' : '#234558'"
      />
    </g>
    <g v-else-if="scene === 5">
      <rect x="319" width="161" height="280" fill="#abbea9" />
      <rect x="319" width="161" height="280" :fill="'url(#' + id + 'grid)'" />
      <g v-for="i in 4" :key="i" :transform="'translate(' + (i * 79 - 23) + ' ' + (120 - i * 18) + ')'">
        <path d="M0 0H76V10L65 16V260H11V16L0 10Z" fill="#f1e8d9" stroke="#343532" />
        <path
          v-for="j in 9"
          :key="j"
          :d="'M' + (j * 5 + 13) + ' 16V240'"
          stroke="#343532"
          stroke-width="1.2"
        />
        <path d="M0 6H76M11 16H65M11 20H65" stroke="#343532" />
      </g>
      <path d="M0 51L480 215V276L0 111Z" :fill="'url(#' + id + 'line)'" />
    </g>
    <g v-else-if="scene === 6">
      <rect width="106" height="280" fill="#edeada" />
      <path fill="#273e43" d="M279 0H480V173H279Z" />
      <g fill="none" stroke="#111e23" stroke-width="1.15">
        <ellipse
          v-for="i in 45"
          :key="i"
          :rx="100 + i * 1.8"
          ry="49"
          cx="239"
          cy="145"
          :transform="'rotate(' + i * 4 + ' 239 145)'"
        />
      </g>
      <circle cx="239" cy="145" r="36" fill="#e9b04a" />
      <circle cx="346" cy="80" r="49" :fill="'url(#' + id + 'line)'" stroke="#e7ede4" />
    </g>
    <g v-else>
      <path d="M0 0H240V280H0Z" fill="#923f32" />
      <circle cx="270" cy="110" r="77" fill="#f9ebcd" />
      <g v-for="i in 9" :key="i" :transform="'translate(' + (i * 28 - 12) + ' ' + (233 - i * 18) + ')'">
        <path d="M0 0l77 -34 99 32 -77 35Z" fill="#e9e6db" stroke="#302d23" />
        <path d="M0 0l99 33v28L0 29Z" fill="#2f403e" />
        <path d="M99 33l77 -35v28l-77 35Z" fill="#b08b67" />
      </g>
    </g>
    <rect
      width="480"
      height="280"
      opacity=".32"
      :filter="'url(#' + id + 'grain)'"
      style="mix-blend-mode: overlay"
    />
  </svg>
</template>
<style scoped>
.plate {
  display: block;
  aspect-ratio: 12/7;
  width: 100%;
  border-radius: 4px;
  overflow: hidden;
  flex: none;
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .plate {
    transition: filter 0.35s var(--ease);
  }
  a:hover .plate {
    filter: contrast(1.08) saturate(1.14);
  }
}
</style>
