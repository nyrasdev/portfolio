import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Two pages: the main portfolio (/) and the graph view (/graph/).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        graph: fileURLToPath(new URL('./graph/index.html', import.meta.url)),
      },
    },
  },
})
