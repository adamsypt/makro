import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH=/makro/ for GitHub Pages, ./ for a self-contained build
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || './',
  build: { outDir: 'dist', emptyOutDir: true }
})
