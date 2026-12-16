import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, searchForWorkspaceRoot } from 'vite'

const appRoot = fileURLToPath(new URL('.', import.meta.url))
const appSrc = fileURLToPath(new URL('./src', import.meta.url))
// Experimental landing that lives outside the app folder (branch experiment/landing-awwwards).
const landing2 = fileURLToPath(new URL('../../landing page 2', import.meta.url))

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@app': appSrc,
      '@landing2': landing2
    },
    // Files in landing page 2 have no node_modules of their own, so shared
    // packages must resolve from this app (one React, one router, one Motion).
    dedupe: ['react', 'react-dom', 'react-router-dom', 'motion', 'framer-motion', 'lenis', 'lucide-react', 'axios']
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    },
    fs: {
      allow: [searchForWorkspaceRoot(appRoot), landing2]
    }
  },
  ssr: {
    noExternal: true
  },
  build: isSsrBuild
    ? {
        outDir: '../../backend/ssr',
        emptyOutDir: true,
        copyPublicDir: false,
        rollupOptions: {
          input: 'src/ssr/renderPage.jsx',
          output: {
            format: 'cjs',
            entryFileNames: 'renderPage.cjs'
          }
        }
      }
    : {}
}))
