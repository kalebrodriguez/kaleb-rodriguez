import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from the custom domain root: https://kaleb-rodriguez.tech/
export default defineConfig({
  base: '/',
  plugins: [react()],
})
