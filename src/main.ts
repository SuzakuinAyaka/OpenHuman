import { createApp, watchEffect } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/source-serif-4/index.css'
import '@fontsource-variable/noto-serif-sc/index.css'
import './style.css'
import './experience.css'
import App from './App.vue'
import { nav } from './i18n'
import Home from './pages/Home.vue'
const pages = import.meta.glob(['./pages/*.vue', '!./pages/Home.vue'])
const map: Record<string, string> = {
  'models/:id?': 'Catalog',
  'agents/:id?': 'Catalog',
  pricing: 'Pricing',
  'docs/:id?': 'Docs',
  'console/:id?': 'Console',
  playground: 'Playground',
  technology: 'Technology',
  status: 'Status',
  benchmarks: 'Benchmarks',
  research: 'Stories',
  about: 'About',
  changelog: 'Stories',
}
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: Home },
    ...Object.entries(map).map(([key, page]) => ({
      path: '/' + key,
      component: pages['./pages/' + page + '.vue'],
    })),
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, _, saved) {
    return saved || (to.hash && /^#[a-z0-9-]+$/.test(to.hash) ? { el: to.hash, top: 90 } : { top: 0 })
  },
})
watchEffect(() => {
  document.title = nav(router.currentRoute.value.path.split('/')[1]) + ' · OpenHuman'
})
createApp(App).use(router).mount('#app')
