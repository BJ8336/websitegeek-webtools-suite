import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Subfolder deployment on shared cPanel hosting (InterServer):
// https://websitegeek.net/web-tools/
export default defineConfig({
  base: '/web-tools/',
  plugins: [react(), tailwindcss()],
})
