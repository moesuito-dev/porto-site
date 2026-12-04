import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Path the page is served from.
// - GitHub Pages (project repository): /porto-site/  (default)
// - Netlify, Vercel or a custom domain at the root: BASE_PATH=/
function basePath(): string {
  const raw = process.env.BASE_PATH?.trim() || '/porto-site/'
  const withLead = raw.startsWith('/') ? raw : `/${raw}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

export default defineConfig({
  base: basePath(),
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // React lives in its own long-lived chunk; tab chunks stay lazy.
        manualChunks(id: string) {
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react-vendor'
        },
      },
    },
  },
})
