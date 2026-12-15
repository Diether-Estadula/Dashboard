import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  plugins:
    command === 'serve'
      ? [VueDevTools({ componentInspector: true, launchEditor: 'code' }), vue()]
      : [vue()],
}))
