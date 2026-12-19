import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const proxy = {
  '/api': { target: process.env.API_PROXY || 'http://127.0.0.1:5050', changeOrigin: true },
}
export default defineConfig({
  plugins: [react(), tailwind()],
  envDir: '..',
  server: { proxy },
  preview: { proxy },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three[\\/]build[\\/]three\.core/ },
            { name: 'three-renderer', test: /three[\\/]build[\\/]three\.module/ },
            { name: 'animation', test: /node_modules[\\/]gsap/ },
          ],
        },
      },
    },
  },
})
