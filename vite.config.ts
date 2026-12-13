import { copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  base: process.env.DEPLOY_BASE || '/',
  plugins: [
    vue(),
    tailwindcss(),
    {
      name: 'static-fallback',
      apply: 'build',
      writeBundle({ dir }) {
        if (dir) copyFileSync(join(dir, 'index.html'), join(dir, '404.html'))
      },
    },
  ],
})
