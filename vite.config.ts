import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { en } from './src/content/en.ts'
import { pageIds, pathOf } from './src/routes.ts'

// Path the page is served from.
// - GitHub Pages (project repository): /porto-site/  (default)
// - Netlify, Vercel or a custom domain at the root: BASE_PATH=/
function basePath(): string {
  const raw = process.env.BASE_PATH?.trim() || '/porto-site/'
  const withLead = raw.startsWith('/') ? raw : `/${raw}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

// The site says what a repository is for, never its name (README.md, "What never goes in").
const repoNames: Record<string, string> = { porto: 'porto', larp: 'engine', 'victory-native': 'old', 'porto-re': 'study', 'porto-site': 'site', 'victory-native-prd': 'docs' }

interface SyncedRanking {
  generatedAt: string
  rows: { list?: { repo: string }[]; avatar?: string }[]
}
const publicRanking = (ranking: SyncedRanking | null | undefined) =>
  ranking && {
    generatedAt: ranking.generatedAt,
    rows: ranking.rows.map(({ avatar: _avatar, ...row }) => ({ ...row, list: row.list?.map((pr) => ({ ...pr, repo: repoNames[pr.repo] ?? 'other' })) })),
  }

// data.json comes from scripts/sync.mjs with more than the site shows. The pages import only the counts of the
// tasks; the ranking, the heaviest part, is served apart as `virtual:ranking` (src/content/ranking.ts).
function publicData(): Plugin {
  const data = fileURLToPath(new URL('./src/content/data.json', import.meta.url))
  return {
    name: 'public-data',
    enforce: 'pre',
    resolveId: (id) => (id === 'virtual:ranking' ? '\0virtual:ranking' : undefined),
    load(id) {
      if (id !== '\0virtual:ranking') return
      this.addWatchFile(data)
      return `export default ${JSON.stringify(publicRanking(JSON.parse(readFileSync(data, 'utf8')).ranking) ?? null)}`
    },
    transform(code, id) {
      if (!id.endsWith('/src/content/data.json')) return
      return JSON.stringify({ trackCounts: JSON.parse(code).trackCounts ?? {} })
    },
  }
}

// GitHub Pages serves files and nothing else. So every page gets a folder with an index.html of its own, with its
// own title for shared links, and an unknown address gets 404.html, which says so inside the site.
function pages(): Plugin {
  let dist = ''
  let base = ''
  const text = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  return {
    name: 'pages',
    apply: 'build',
    configResolved(config) {
      dist = fileURLToPath(new URL(`${config.build.outDir}/`, import.meta.url))
      base = config.base
    },
    closeBundle() {
      const html = readFileSync(`${dist}index.html`, 'utf8')
      const with_ = (title: string, description: string, address: string) =>
        html
          .replace(/<title>[^<]*/, `<title>${text(title)}`)
          .replace(/((?:name|property)="(?:og|twitter):title" content=")[^"]*/g, `$1${text(title)}`)
          .replace(/((?:name|property)="(?:(?:og|twitter):)?description" content=")[^"]*/g, `$1${text(description)}`)
          .replace(/(rel="canonical" href="|property="og:url" content=")([^"]*)/g, `$1$2${address}`)
      for (const id of pageIds) {
        const { title, description } = en.meta.pages[id]
        const folder = pathOf(id, base).slice(base.length)
        mkdirSync(dist + folder, { recursive: true })
        writeFileSync(`${dist}${folder}index.html`, with_(title, description, folder))
      }
      writeFileSync(`${dist}404.html`, with_(`${en.meta.notFound.title} · Porto`, en.meta.notFound.text, ''))
      // The progress picture is drawn elsewhere (README.md) and names its third track after the old bases.
      const progress = readFileSync(`${dist}progress.svg`, 'utf8')
      writeFileSync(`${dist}progress.svg`, progress.replace(/>Proofs: [^<]+ \(V\)</, '>Proofs in the game (V)<'))
    },
  }
}

export default defineConfig({
  base: basePath(),
  plugins: [react(), tailwindcss(), publicData(), pages()],
  build: {
    rollupOptions: {
      output: {
        // React lives in its own long-lived chunk; page chunks stay lazy.
        manualChunks(id: string) {
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react-vendor'
        },
      },
    },
  },
})
