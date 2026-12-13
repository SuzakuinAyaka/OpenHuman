<script setup lang="ts">
import { computed, ref } from 'vue'
import { now, day, clock, dayMs, bio, hm, incidents, services, health } from '../mocks/runtime'
import { t, tr } from '../i18n'
const selected = ref(''),
  limit = ref(6)
const days = computed(() =>
  Array.from({ length: 90 }, (_, i) => {
    const ms = now.value - (89 - i) * dayMs
    const until = i === 89 ? bio.value.minute : 1440
    return {
      date: day(ms),
      events: incidents(ms)
        .filter((e) => e.start <= until)
        .map((e) => ({ ...e, elapsed: Math.min(until - e.start, e.length) })),
    }
  }),
)
const history = computed(() =>
  days.value.flatMap((d) => d.events.map((e) => ({ ...e, date: d.date }))).reverse(),
)
const rows = computed(() =>
  services.map((name, i) => {
    const events = history.value.filter((e) => e.systems.includes(i))
    const min =
      89 * 1440 +
      bio.value.minute -
      events.filter((e) => e.level === 4).reduce((sum, e) => sum + e.elapsed, 0)
    const lost = events.filter((e) => e.level === 2 || e.level === 3).reduce((sum, e) => sum + e.elapsed, 0)
    return {
      name,
      uptime: ((1 - lost / min) * 100).toFixed(3),
      level: bio.value.event?.systems.includes(i) ? bio.value.event.level : 0,
      days: days.value.map((d) => {
        const es = d.events.filter((e) => e.systems.includes(i))
        return {
          date: d.date,
          level: es.find((e) => e.level !== 4)?.level ?? 0,
          hint: d.date + ' · ' + (es.map((e) => tr(e.desc)).join(' / ') || tr(health[0])),
        }
      }),
    }
  }),
)
</script>
<template>
  <div class="wrap page stack max-w-4xl">
    <div class="row spread">
      <h1>{{ t('服务状态', 'System status') }}</h1>
      <small
        >{{ t('模拟监控', 'Simulated monitoring') }} ·
        {{ clock(now).slice(0, 19).replace('T', ' ') }} UTC+8</small
      >
    </div>
    <div class="panel stack my-4">
      <h3 class="row">
        <span class="dot" :class="{ off: bio.event }"></span>{{ tr(health[bio.event?.level ?? 0]) }}
      </h3>
      <p v-if="bio.event">
        {{ tr(bio.event.desc) }} · {{ hm(bio.event.start) }}–{{ hm(bio.event.start + bio.event.length) }}
      </p>
      <p>
        {{
          t(
            '每日 00:00–08:00 进行计划睡眠维护。图中仅统计服务时段，部分及严重中断均计入不可用时间。',
            'Daily sleep maintenance from 00:00 to 08:00. Charts exclude maintenance. Partial and major outages count as downtime.',
          )
        }}
      </p>
    </div>
    <div class="row spread">
      <h3>{{ t('最近 90 天', 'Last 90 days') }}</h3>
      <small>{{ t('可用率', 'Uptime') }}</small>
    </div>
    <div class="row small">
      <span class="row" v-for="(h, i) in health" :key="i"><i :class="'dot s' + i"></i>{{ tr(h) }}</span>
    </div>
    <p aria-live="polite" class="small">
      {{ selected || t('选中日期条查看当天事件。', 'Select a day to inspect incidents.') }}
    </p>
    <div class="stack rule" v-for="r in rows" :key="r.name">
      <div class="row spread">
        <b>{{ r.name }}</b><small>{{ tr(health[r.level]) }}　{{ r.uptime }}%</small>
      </div>
      <div class="days">
        <button
          v-for="d in r.days"
          :key="d.date"
          :title="d.hint"
          :class="'s' + d.level"
          :aria-label="r.name + ' ' + d.hint"
          @click="selected = r.name + ' · ' + d.hint"
          @focus="selected = r.name + ' · ' + d.hint"
        ></button>
      </div>
    </div>
    <h2 class="mt-8">{{ t('历史事件', 'Incident history') }}</h2>
    <article v-for="e in history.slice(0, limit)" :key="e.date + e.index" class="rule stack">
      <small>{{ e.date }} · {{ hm(e.start) }}–{{ hm(e.start + e.length) }} · {{ tr(health[e.level]) }}</small>
      <h4>{{ tr(e.desc) }}</h4>
      <p>{{ e.systems.map((i) => services[i]).join(' / ') }}</p>
    </article>
    <button class="btn" v-if="limit < history.length" @click="limit += 14">
      {{ t('更早事件', 'Earlier events') }}
    </button>
  </div>
</template>
<style scoped>
.days {
  display: flex;
  gap: 2px;
}
.days button {
  height: 30px;
  border-radius: 1px;
  flex: 1;
}
.days button:hover,
.days button:focus {
  outline: 2px solid var(--ink);
}
.s0 {
  background: var(--ok);
}
.s1 {
  background: #c59822;
}
.s2 {
  background: #dc6933;
}
.s3 {
  background: #cf3541;
}
.s4 {
  background: #83869a;
}
@media (max-width: 600px) {
  .days {
    gap: 1px;
  }
}
</style>
