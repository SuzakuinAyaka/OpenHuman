<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Play, Pause } from '@lucide/vue'
import { t } from '../i18n'
const base = ref<HTMLCanvasElement>(),
  overlay = ref<HTMLCanvasElement>()
const media = matchMedia('(prefers-reduced-motion: reduce)')
const paused = ref(media.matches)
function motion() {
  paused.value = media.matches
}
let frame = 0
onUnmounted(() => {
  cancelAnimationFrame(frame)
  media.removeEventListener('change', motion)
})
onMounted(() => {
  media.addEventListener('change', motion)
  const ctx = base.value!.getContext('2d')!,
    live = overlay.value!.getContext('2d')!
  let seed = 1997
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, PI, hypot } = Math
  ctx.scale(2, 2)
  live.scale(2, 2)
  const edges: number[][] = []
  const color = '#db5826'
  // 对每一束曲线的控制点进行插值，形成连续的神经纤维切面。
  type Point = [number, number]
  function bundle(top: Point[], bottom: Point[], count: number, bend: number) {
    const cross: Point[][] = []
    for (let i = 0; i <= count; i++) {
      const u = i / count
      const pts = top.map(
        ([x, y], j) =>
          [
            x +
              (bottom[j][0] - x) * u +
              bend * sin(PI * u) * (j === 0 ? -0.38 : j === top.length - 1 ? 0.27 : sin(j * 1.52) * 0.74),
            y +
              (bottom[j][1] - y) * u +
              bend * sin(PI * u) * (j === 0 || j === top.length - 1 ? 0 : cos(j * 1.4) * 0.85),
          ] as Point,
      )
      // 两端使用与上下轮廓相切的三次曲线，避免纤维束在边缘齐切。
      function cap(j: number, a: Point, b: Point) {
        const v = 1 - u
        const coord = (axis: number) =>
          v ** 3 * top[j][axis] + 3 * v * v * u * a[axis] + 3 * v * u * u * b[axis] + u ** 3 * bottom[j][axis]
        pts[j] = [coord(0), coord(1)]
      }
      const end = pts.length - 1
      if (count === 48) {
        cap(0, [54, 267], [65, 295])
        cap(end, [636, 313], [615, 340])
      }
      if (count === 28) {
        cap(0, [221, 306], [223, 338])
        cap(end, [550, 305], [552, 326])
      }
      if (count === 17) cap(end, [426, 496], [433, 498])
      if (count === 24) cap(end, [569, 405], [561, 413])
      const line: Point[] = []
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[Math.max(j - 1, 0)],
          b = pts[j],
          c = pts[j + 1],
          d = pts[Math.min(j + 2, pts.length - 1)]
        for (let k = 0; k < 14; k++) {
          const v = k / 14
          const at = (n: number) =>
            b[n] +
            0.5 *
              v *
              (c[n] -
                a[n] +
                v * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + v * (-a[n] + 3 * b[n] - 3 * c[n] + d[n])))
          line.push([at(0), at(1)])
        }
      }
      line.push(pts[end])
      cross.push(line)
      ctx.beginPath()
      line.forEach(([x, y]) => ctx.lineTo(x, y))
      ctx.strokeStyle = color
      ctx.lineWidth = i % 9 === 0 ? 1.55 : 1
      ctx.globalAlpha = i % 9 === 0 ? 0.85 : 0.64
      ctx.stroke()
    }
    for (let j = 0; j < cross[0].length; j += 4) {
      ctx.beginPath()
      cross.forEach((row) => ctx.lineTo(...row[j]))
      ctx.globalAlpha = 0.24
      ctx.lineWidth = 0.72
      ctx.stroke()
    }
    for (let n = 0; n < count / 3; n++) {
      const row = cross[Math.floor(random() * count)]
      const start = Math.floor(random() * (row.length - 20))
      const [x, y] = row[start],
        [a, b] = row[start + 19]
      if (hypot(a - x, b - y) > 25) edges.push([x, y, a, b])
    }
  }
  bundle(
    [
      [343, 344],
      [372, 399],
      [382, 441],
      [402, 477],
      [411, 482],
    ],
    [
      [472, 337],
      [444, 395],
      [423, 426],
      [423, 460],
      [430, 480],
    ],
    17,
    10,
  )
  bundle(
    [
      [389, 340],
      [448, 321],
      [527, 298],
      [582, 324],
      [587, 363],
      [575, 390],
    ],
    [
      [389, 340],
      [401, 394],
      [456, 426],
      [504, 431],
      [523, 430],
      [546, 419],
    ],
    24,
    17,
  )
  bundle(
    [
      [75, 226],
      [97, 183],
      [134, 129],
      [234, 76],
      [335, 54],
      [448, 76],
      [543, 123],
      [604, 202],
      [621, 240],
      [629, 277],
    ],
    [
      [104, 307],
      [148, 316],
      [199, 300],
      [256, 278],
      [329, 250],
      [383, 206],
      [457, 192],
      [504, 246],
      [549, 321],
      [597, 332],
    ],
    48,
    58,
  )
  bundle(
    [
      [247, 293],
      [283, 280],
      [351, 248],
      [411, 214],
      [463, 208],
      [504, 267],
      [546, 321],
    ],
    [
      [240, 347],
      [262, 358],
      [305, 389],
      [380, 369],
      [444, 354],
      [510, 333],
      [546, 321],
    ],
    28,
    23,
  )
  const nodes: Point[] = [
    [100, 231],
    [166, 188],
    [182, 274],
    [232, 132],
    [259, 218],
    [314, 102],
    [356, 169],
    [303, 297],
    [376, 321],
    [438, 246],
    [502, 298],
    [469, 130],
    [539, 180],
    [573, 260],
    [492, 365],
    [288, 347],
    [396, 104],
    [417, 391],
  ]
  for (const [i, [x, y]] of nodes.entries()) {
    for (const [a, b] of nodes.slice(i + 1)) {
      if (hypot(a - x, b - y) > 143) continue
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(a, b)
      ctx.globalAlpha = 0.54
      ctx.lineWidth = 0.95
      ctx.stroke()
      edges.push([x, y, a, b])
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = color
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x, y, i % 3 === 0 ? 5 : 3, 0, 2 * PI)
    ctx.fill()
    if (i % 3 === 0) {
      ctx.beginPath()
      ctx.arc(x, y, 10, 0, 2 * PI)
      ctx.stroke()
    }
  }
  let elapsed = 0,
    last = 0
  function draw(time: number) {
    if ((!paused.value && time - last > 34) || !last) {
      elapsed += Math.min(50, time - last)
      last = time
      live.clearRect(0, 0, 700, 550)
      for (let i = 0; i < 17; i++) {
        const pos = elapsed / 1900 + i * 13.74
        const [x, y, a, b] = edges[Math.floor(pos) % edges.length]
        const f = pos % 1
        const cx = x + f * (a - x),
          cy = y + f * (b - y)
        live.strokeStyle = '#fff2cf'
        live.lineWidth = 1.4
        live.beginPath()
        live.moveTo(cx, cy)
        live.lineTo(cx - (a - x) * 0.28, cy - (b - y) * 0.28)
        live.stroke()
        live.fillStyle = '#fff9de'
        live.shadowColor = '#ff6b19'
        live.shadowBlur = 9
        live.beginPath()
        live.arc(cx, cy, 2.7 * sin(f * PI), 0, PI * 2)
        live.fill()
        live.shadowBlur = 0
      }
    }
    frame = requestAnimationFrame(draw)
  }
  draw(performance.now())
})
</script>
<template>
  <figure class="brain">
    <canvas
      ref="base"
      width="1400"
      height="1100"
      role="img"
      :aria-label="
        t('由神经元与突触组成的脑部侧视示意图', 'Side view of a brain formed from connected neurons')
      "
    ></canvas>
    <canvas ref="overlay" width="1400" height="1100" aria-hidden="true"></canvas>
    <svg viewBox="0 0 700 550" aria-hidden="true">
      <g stroke="currentColor" fill="none" opacity=".48">
        <path d="M32 48h12m-6 -6v12M654 48h12m-6 -6v12M32 498h12m-6 -6v12M654 498h12m-6 -6v12" />
        <path d="M149 389h54l63 -70M532 170l53 -64h67" stroke-width=".9" />
        <circle cx="266" cy="319" r="6" />
        <circle cx="532" cy="170" r="6" />
      </g>
      <g fill="currentColor" font-family="monospace" font-size="12">
        <text x="63" y="393">BioCore™</text>
        <text x="592" y="97">N · 086</text>
      </g>
    </svg>
    <figcaption>
      <button
        class="icon"
        :aria-label="paused ? t('播放动画', 'Play animation') : t('暂停动画', 'Pause animation')"
        @click="paused = !paused"
      >
        <component :is="paused ? Play : Pause" fill="currentColor" /></button
      >Fig. 01　{{ t('生物神经网络', 'Biological neural network') }}
    </figcaption>
  </figure>
</template>
<style scoped>
.brain {
  position: relative;
  aspect-ratio: 700/550;
  width: 100%;
  color: var(--muted);
}
canvas,
.brain > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
figcaption {
  position: absolute;
  bottom: 2%;
  left: 12%;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  font-family: var(--mono);
}
.icon {
  border: 1px solid var(--line);
  border-radius: 50%;
  font-size: 11px;
  min-width: 32px;
  min-height: 32px;
}
@media (max-width: 600px) {
  figcaption {
    font-size: 11px;
    bottom: -18px;
    left: 0;
  }
  .brain {
    margin-bottom: 22px !important;
  }
  .icon {
    min-height: 36px;
    min-width: 36px;
  }
}
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-theme='light']) .brain canvas:first-child) {
    filter: brightness(1.38) saturate(0.85);
  }
}
:global([data-theme='dark'] .brain canvas:first-child) {
  filter: brightness(1.38) saturate(0.85);
}
</style>
