import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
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

// The contributor ranking is the heaviest part of data.json and only its own tab shows it: it is taken
// out of the JSON the entry chunk imports and served as `virtual:ranking` (src/content/ranking.ts).
function splitRanking(): Plugin {
  const data = fileURLToPath(new URL('./src/content/data.json', import.meta.url))
  return {
    name: 'split-ranking',
    enforce: 'pre',
    resolveId: (id) => (id === 'virtual:ranking' ? '\0virtual:ranking' : undefined),
    load(id) {
      if (id !== '\0virtual:ranking') return
      this.addWatchFile(data)
      return `export default ${JSON.stringify(JSON.parse(readFileSync(data, 'utf8')).ranking ?? null)}`
    },
    transform(code, id) {
      if (!id.endsWith('/src/content/data.json')) return
      const { ranking: _ranking, ...rest } = JSON.parse(code)
      return JSON.stringify(rest)
    },
  }
}

export default defineConfig({
  base: basePath(),
  plugins: [react(), tailwindcss(), splitRanking()],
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
