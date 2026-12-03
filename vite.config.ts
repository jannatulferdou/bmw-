import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          const moduleId = id.replaceAll('\\', '/')
          if (/node_modules\/(react|react-dom|scheduler)\//.test(moduleId)) {
            return 'react-runtime'
          }
          if (moduleId.includes('/node_modules/three/')) return 'three-engine'
          if (moduleId.includes('/node_modules/@react-three/')) return 'three-react'
        },
      },
    },
  },
})
