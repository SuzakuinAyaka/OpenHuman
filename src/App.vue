<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import {
  ChevronDown,
  ArrowUpRight,
  Globe2,
  Monitor,
  Sun,
  Moon,
  Menu,
  Activity,
  ArrowRight,
} from '@lucide/vue'
import { en, t, tr, nav, theme, stateName } from './i18n'
import { db, remaining, plan, occupied, contextSize, state, warning, runningConfig } from './stores/account'
import { clock, now, bio } from './mocks/runtime'
import { effortNames, priorities, modelById } from './mocks/catalog'
import { attention } from './stores/engine'
import SiteMenu from './components/SiteMenu.vue'
import Modal from './components/Modal.vue'
const groups = [
  ['模型|Models', 'models', 'models/openhuman-32b', 'models/openhuman-2b-flash', 'models?compare=1'],
  ['产品|Products', 'playground', 'agents'],
  ['研究|Research', 'technology', 'benchmarks', 'research'],
  ['开发者|Developers', 'docs', 'changelog', 'status'],
  ['pricing'],
  ['about'],
]
const label = (key: string) =>
  key.includes('?')
    ? t('模型比较', 'Compare models')
    : key.includes('/')
      ? key.includes('-32')
        ? 'Soma 32B'
        : 'Soma 2B Flash'
      : nav(key)
const config = () => runningConfig.value?.settings ?? db.settings
const root = import.meta.env.BASE_URL
const route = useRoute()
const menu = ref(''),
  directory = ref(false),
  inspect = ref(false)
function switchView(change: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change()
    return
  }
  document.startViewTransition(async () => {
    change()
    await nextTick()
  })
}
function close() {
  menu.value = ''
  directory.value = false
  inspect.value = false
}
watch(() => route.fullPath, close)
const themes = [
  ['system', '跟随系统|System', Monitor],
  ['light', '浅色|Light', Sun],
  ['dark', '深色|Dark', Moon],
] as const
function showInspector() {
  close()
  inspect.value = true
}
function showDirectory() {
  close()
  directory.value = true
}
function chooseTheme(id: string) {
  close()
  switchView(() => (theme.value = id))
}
</script>
<template>
  <div class="site" @keydown.esc="close" @click="close">
    <a class="skip" href="#content">{{ t('跳到正文', 'Skip to content') }}</a>
    <header>
      <div class="wrap bar">
        <RouterLink class="brand" to="/" @click="close"
          ><img :src="root + 'brand.svg'" alt="" />OpenHuman</RouterLink
        >
        <nav @click.stop>
          <template v-for="[key, ...items] in groups" :key="key">
            <div class="drop" v-if="items.length">
              <button
                :class="{ active: items.includes(route.path.slice(1)) }"
                @click="menu = menu === key ? '' : key"
                :aria-expanded="menu === key"
              >
                {{ tr(key) }} <ChevronDown :size="14" />
              </button>
              <div class="popup" v-if="menu === key">
                <RouterLink v-for="item in items" :key="item" :to="'/' + item" @click="close">{{
                  label(item)
                }}</RouterLink>
              </div>
            </div>
            <RouterLink v-else :to="'/' + key" @click="close">{{ nav(key) }}</RouterLink>
          </template>
        </nav>
        <div class="row actions">
          <button
            class="runtime"
            @click.stop="showInspector"
            aria-label="BioCore Runtime"
            :title="'BioCore · ' + stateName(state)"
          >
            <span class="dot" :class="{ off: bio.blocked }"></span
            ><span class="sr-only">{{ stateName(state) }}</span
            ><Activity />
          </button>
          <button
            class="icon language"
            @click="switchView(() => (en = !en))"
            :aria-label="t('Switch to English', '切换到简体中文')"
          >
            <Globe2 />{{ t('中', 'EN') }}
          </button>
          <div class="drop" @click.stop>
            <button
              class="icon"
              :aria-label="t('主题', 'Theme')"
              :aria-expanded="menu === 'theme'"
              @click="menu = menu === 'theme' ? '' : 'theme'"
            >
              <component :is="themes.find((x) => x[0] === theme)?.[2]" />
            </button>
            <div class="popup right" v-if="menu === 'theme'">
              <button
                v-for="[id, title, icon] of themes"
                :key="id"
                :aria-pressed="theme === id"
                @click="chooseTheme(id)"
              >
                <component :is="icon" />{{ tr(title) }}
              </button>
            </div>
          </div>
          <RouterLink class="btn primary desk" to="/console"
            >{{ nav('console') }} <ArrowUpRight
          /></RouterLink>
          <button
            class="icon menu-toggle"
            aria-label="Menu"
            aria-haspopup="dialog"
            @click.stop="showDirectory"
            :aria-expanded="directory"
          >
            <Menu />
          </button>
        </div>
      </div>
    </header>
    <SiteMenu v-if="directory" :groups="groups" :label="label" @close="directory = false" />
    <div v-if="warning" role="alert">{{ warning }}</div>
    <main id="content" :class="{ editorial: !/^\/(docs|console|playground)/.test(route.path) }">
      <RouterView v-slot="{ Component }"
        ><Transition name="page"
          ><component :is="Component" :key="route.path + (route.query.compare ?? '')" /></Transition
      ></RouterView>
    </main>

    <Modal v-if="inspect" title="BioCore Runtime" @close="inspect = false" @click.stop>
      <p>{{ clock(now).slice(11, 19) }} UTC+8 · {{ stateName(state) }} · {{ plan.name }}</p>
      <div
        v-for="[key, v] in [
          [nav('models'), modelById(config().model).name],
          [t('推理预算', 'Budget'), tr(effortNames[config().effort])],
          [t('运行任务 / 排队', 'Running / queued'), Number(occupied) + ' / 0'],
          [t('今日剩余请求', 'Requests left'), remaining],
          [t('营养储备', 'Nutrition'), bio.nutrition + '%'],
          [
            t('上下文', 'Context'),
            (runningConfig?.tokens ?? contextSize) + ' / ' + modelById(config().model).context + 'K',
          ],
        ]"
        :key="key"
        class="row spread"
      >
        <span>{{ key }}</span><strong>{{ v }}</strong>
      </div>
      <h4>{{ t('注意力分配权重', 'Attention weights') }}</h4>
      <div class="row spread" v-for="(v, i) in attention(config())" :key="i">
        {{ tr([priorities[0], priorities[1], '外部工具|External tools', priorities[2], priorities[3]][i])
        }}<progress :value="v" max="60" />
      </div>
      <RouterLink to="/status" class="btn">{{ nav('status') }} <ArrowRight /></RouterLink>
    </Modal>
    <footer v-if="!/^\/(console|playground|docs)/.test(route.path)">
      <div class="wrap">
        <div class="row spread"><strong class="text-2xl">OpenHuman</strong>AGI is not artificial.</div>
        <div class="row my-8">
          <RouterLink
            v-for="key of [
              'models',
              'technology',
              'agents',
              'research',
              'benchmarks',
              'pricing',
              'docs',
              'console',
              'playground',
              'about',
              'changelog',
              'status',
            ]"
            :key="key"
            :to="'/' + key"
            >{{ nav(key) }}</RouterLink
          >
          <a
            class="inline-flex items-center gap-1"
            href="https://github.com/SuzakuinAyaka/OpenHuman"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="t('GitHub 仓库（新标签页打开）', 'GitHub repository (opens in a new tab)')"
          >
            GitHub <ArrowUpRight :size="16" aria-hidden="true" />
          </a>
        </div>
        <small
          >© 2026 OpenHuman　{{
            t(
              '虚构产品，服务和数据均为本地模拟。',
              'Fictional products. All services and data are locally simulated.',
            )
          }}</small
        >
      </div>
    </footer>
  </div>
</template>
