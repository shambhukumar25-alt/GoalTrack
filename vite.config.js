// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   server: {
//     port: 5173,
//     headers: { 'Cross-Origin-Opener-Policy': 'same-origin-allow-popups' },
//   },
// })



import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  server: {
    port: 5173,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },

  build: {
    target: 'es2020',
    minify: 'oxc',
    sourcemap: false,

    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) return 'icons'
            if (
              id.includes('react') ||
              id.includes('scheduler')
            ) return 'react-vendor'
            if (id.includes('axios')) return 'axios'
          }
        },
      },
    },

    chunkSizeWarningLimit: 600,
  },
})
