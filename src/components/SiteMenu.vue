<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ArrowUpRight, ChevronDown, X } from '@lucide/vue'
import { nav, t, tr } from '../i18n'
import { models, agents } from '../mocks/catalog'
import Plate from './Plate.vue'
defineProps<{ groups: string[][]; label: (key: string) => string }>()
defineEmits(['close'])
const box = ref<HTMLDialogElement>()
const open = ref<string[]>([])
function toggle(key: string) {
  open.value = open.value.includes(key) ? open.value.filter((x) => x !== key) : [...open.value, key]
}
onMounted(() => box.value?.showModal())
const featured = [
  ['models/openhuman-32b-adaptive', 'Soma 32B Adaptive', '模型发布|Model release', 0],
  [
    'research',
    '把一次解答变成下一次的能力|From a single answer to lasting knowledge',
    '研究笔记|Research notes',
    2,
  ],
  ['technology', 'BioCore', '技术架构|Architecture', 3],
] as const
</script>
<template>
  <dialog
    ref="box"
    class="sitemap"
    @click.stop
    @close="$emit('close')"
    :aria-label="t('全站导航', 'Site directory')"
  >
    <div class="wrap row spread top">
      <RouterLink to="/" class="brand" @click="box?.close()">OpenHuman</RouterLink
      ><button autofocus class="icon" :aria-label="t('关闭菜单', 'Close menu')" @click="box?.close()">
        <X />
      </button>
    </div>
    <div class="wrap directory">
      <div class="features stack">
        <RouterLink
          v-for="[path, title, kind, art] in featured"
          :key="path"
          :to="'/' + path"
          class="stack"
          @click="box?.close()"
          ><small>{{ tr(kind) }}</small
          ><Plate :index="art" />
          <h3>{{ tr(title) }}</h3></RouterLink
        >
      </div>
      <nav :aria-label="t('全部页面', 'All pages')">
        <RouterLink class="heading" to="/" @click="box?.close()">{{ nav('') }}</RouterLink>
        <div v-for="[key, ...items] in groups" :key="key">
          <template v-if="items.length"
            ><button class="heading" :aria-expanded="open.includes(key)" @click="toggle(key)">
              {{ tr(key) }}<ChevronDown />
            </button>
            <div v-if="open.includes(key)" class="links reveal">
              <RouterLink v-for="item in items" :key="item" :to="'/' + item" @click="box?.close()"
                >{{ label(item) }} <ArrowUpRight
              /></RouterLink>
              <template v-if="items[0] === 'models'"
                ><RouterLink
                  v-for="m in models.filter((x) => !items.includes('models/' + x.id))"
                  :key="m.id"
                  :to="'/models/' + m.id"
                  @click="box?.close()"
                  >{{ m.name }}</RouterLink
                ></template
              >
              <template v-if="items.includes('agents')"
                ><RouterLink
                  v-for="a in agents"
                  :key="a.name"
                  :to="'/agents/' + a.name.toLowerCase()"
                  @click="box?.close()"
                  >Human {{ a.name }}</RouterLink
                ></template
              >
            </div></template
          >
          <RouterLink v-else class="heading" :to="'/' + key" @click="box?.close()">{{ nav(key) }}</RouterLink>
        </div>
        <RouterLink to="/console" class="heading" @click="box?.close()"
          >{{ nav('console') }}<ArrowUpRight
        /></RouterLink>
      </nav>
    </div>
  </dialog>
</template>
<style scoped>
.sitemap {
  margin: 0;
  max-width: none;
  max-height: none;
  width: 100%;
  height: 100dvh;
  background: var(--paper);
  border: none;
  border-radius: 0;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  user-select: none;
}
.top {
  position: sticky;
  top: 0;
  z-index: 2;
  height: var(--header);
  background: var(--paper);
  border-bottom: 1px solid var(--line);
}
.icon {
  border: 1px solid var(--line);
  width: 44px;
}
.directory {
  display: grid;
  grid-template-columns: 30% 45%;
  justify-content: space-between;
  align-items: start;
  padding: 5vh 0 12vh;
}
.features {
  gap: 52px;
}
.features a {
  gap: 12px;
}
.features small {
  font-size: 0.94rem;
}
nav {
  position: sticky;
  top: calc(var(--header) + 5vh);
  padding-right: 4%;
}
.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font: 510 clamp(1.6rem, 2.65vw, 3.1rem)/1.45 var(--display);
  padding: 9px 0;
  width: 100%;
  color: var(--muted);
}
.heading svg {
  width: 0.65em;
  transition: transform 0.2s;
}
.heading[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.heading:hover,
.heading[aria-expanded='true'],
.router-link-exact-active {
  color: var(--ink);
}
.links {
  padding: 15px 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  font-size: 0.95rem;
  border-block: 1px solid var(--line);
}
.links a {
  display: flex;
  align-items: center;
  gap: 5px;
}
@media (max-width: 760px) {
  .directory {
    display: flex;
    flex-direction: column-reverse;
    gap: 42px;
  }
  .features {
    width: 100%;
  }
  nav {
    position: static;
    width: 100%;
    padding: 0;
  }
  .links {
    font-size: 0.87rem;
  }
  .heading {
    padding: 8px 0;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .sitemap[open] {
    animation: drop 0.35s var(--ease);
  }
  @keyframes drop {
    from {
      opacity: 0.4;
      transform: translateY(-24px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
}
</style>
