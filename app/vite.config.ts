import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const minimaxTarget = (env.MINIMAX_UPSTREAM_BASE_URL || 'https://minnimax.chat/v1').replace(/\/$/, '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api/minimax': {
          target: minimaxTarget,
          changeOrigin: true,
          rewrite: (proxyPath) => proxyPath.replace(/^\/api\/minimax/, ''),
        },
      },
    },
    test: {
      include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
