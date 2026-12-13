<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check } from '@lucide/vue'
import { t, tr, tickets } from '../i18n'
import { plans } from '../mocks/catalog'
import { db, occupied, plan, subscribe, money } from '../stores/account'
import Modal from '../components/Modal.vue'
const choice = ref(-1),
  next = computed(() => plans[choice.value])
const rows = computed(() => [
  ['Flash', '✓', '✓', '✓'],
  ['Thinking', ...plans.map((p) => p.thinking)],
  ['Pro Reasoning', ...plans.map((p) => p.pro)],
  ['Adaptive', '—', '✓', '✓'],
  ['智能体|Agents', 'Code, Math', '全部|All', '全部|All'],
  ['外部工具|External tools', ...plans.map((p) => p.external)],
  ['持久记忆|Persistent memories', ...plans.map((p) => p.memory)],
  ['并发请求|Concurrency', 1, 1, 1],
  ['睡眠维护|Sleep', '8 h', '8 h', '8 h'],
])
function confirmPlan() {
  if (subscribe(choice.value)) choice.value = -1
}
</script>
<template>
  <div class="wrap page">
    <div class="intro">
      <h1>{{ t('订阅与定价', 'Plans and pricing') }}</h1>
      <p>
        {{
          t(
            '按需增加推理预算。所有方案共享一个碳基实例。',
            'Scale reasoning on demand. Every plan shares one biological instance.',
          )
        }}
      </p>
    </div>
    <div class="grid3">
      <article v-for="(p, i) in plans" :key="p.name" class="panel stack" :class="{ current: db.plan === i }">
        <h3>{{ p.name }}</h3>
        <p>
          {{
            tr(
              [
                '试用日常对话、简单计算与代码助手。|Try everyday chat, simple calculations and coding help.',
                '适合持续开发。解锁全部智能体，并为关键任务预留 Pro 额度。|For everyday development. Access all agents and reserve Pro calls for critical work.',
                '为复杂工程提供更多验证轮次和工具优先级。实例数量保持为一。|For complex engineering with more review cycles and priority tool access. Still one instance.',
              ][i],
            )
          }}
        </p>
        <div class="mt-auto">
          <strong class="text-5xl">{{ p.price }}</strong> {{ tickets() }} / {{ t('月', 'month') }}
        </div>
        <p>{{ p.daily }} {{ t('次请求 / 日', 'requests / day') }}</p>
        <button
          class="btn w-full"
          :disabled="db.plan === i || occupied"
          :class="{ primary: db.plan !== i }"
          @click="choice = i"
        >
          <Check v-if="db.plan === i" />{{
            db.plan === i ? t('当前方案', 'Current plan') : t('选择 ', 'Choose ') + p.name
          }}
        </button>
      </article>
    </div>
    <h3 class="mt-12 mb-4">{{ t('功能与每日额度', 'Features and daily quotas') }}</h3>
    <div class="table">
      <table>
        <thead>
          <tr>
            <th>{{ t('功能', 'Feature') }}</th>
            <th v-for="p in plans" :key="p.name">{{ p.name }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row[0]">
            <td v-for="(v, i) in row" :key="i">{{ tr(String(v)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="my-6">
      {{
        t(
          '推理按 Token 和工具调用另计。Pro 提供外部工具优先级，不能跳过睡眠维护。更高的推理预算可能使 Pro 的首字延迟高于 Plus。',
          'Token and tool charges are separate. Pro gives tools priority and retains sleep maintenance. Its higher budget can mean slower first tokens than Plus.',
        )
      }}
    </p>
    <RouterLink class="btn" to="/console/billing">{{
      t('查看模拟账单', 'View simulated billing')
    }}</RouterLink>
    <Modal v-if="next" @close="choice = -1" :title="t('确认订阅', 'Confirm subscription')">
      <h3>{{ plan.name }} → {{ next.name }}</h3>
      <p>
        {{
          t(
            '立即生效，全额扣费，原方案不退款。每月 1 日自动续费，余额不足时转回 Free。仅本地模拟。',
            'Effective now. Full charge, no refunds. Renews on the first of each month or falls back to Free for insufficient funds. Simulation only.',
          )
        }}
      </p>
      <div>{{ db.balance }} − {{ next.price }} = {{ money(db.balance - next.price) }} {{ tickets() }}</div>
      <RouterLink v-if="next.price > db.balance" class="btn" to="/console/billing">{{
        t('余额不足，前往充值', 'Insufficient balance. Top up')
      }}</RouterLink>
      <button v-else class="btn primary" :disabled="occupied" @click="confirmPlan">
        {{ t('确认切换', 'Confirm change') }}
      </button></Modal
    >
  </div>
</template>
<style scoped>
.current {
  border-color: var(--ink);
}
.panel .btn {
  width: 100%;
}
</style>
