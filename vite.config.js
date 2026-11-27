import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site from https://jonghwascript.github.io/product-list-with-cart/
  base: '/product-list-with-cart/',
})
