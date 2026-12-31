import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { wordwaveLocal } from './wordwave-local.ts'
export default defineConfig({
  plugins: [react(), { name: 'wordwave-local', configureServer: wordwaveLocal, configurePreviewServer: wordwaveLocal }],
  server: {
    proxy: {
      '/horoscope-api': {
        target: 'https://freehoroscopeapi.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/horoscope-api/, ''),
      },
    },
  },
})
