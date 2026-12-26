// Serves dist/ as GitHub Pages does: files only, a folder's index.html, a redirect to the address with the final
// slash, and 404.html for the rest. `vite preview` answers every address with the home page, which would hide a
// page that has no file of its own.
//
//   node scripts/pages-server.mjs [port]
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const base = '/porto-site/'
const port = Number(process.argv[2] ?? 4173)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' }
const kind = async (path) => stat(path).then((s) => (s.isDirectory() ? 'folder' : 'file'), () => null)

createServer(async (request, response) => {
  const { pathname, search } = new URL(request.url, 'http://localhost')
  const send = async (status, file) => {
    response.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
    response.end(await readFile(file))
  }
  const inside = normalize(decodeURIComponent(pathname)).replaceAll('\\', '/')
  if (!inside.startsWith(base)) return send(404, join(dist, '404.html'))
  const file = join(dist, inside.slice(base.length))
  const what = await kind(file)
  if (what === 'file') return send(200, file)
  if (what === 'folder' && !pathname.endsWith('/')) return response.writeHead(301, { location: `${pathname}/${search}` }).end()
  if (what === 'folder' && (await kind(join(file, 'index.html')))) return send(200, join(file, 'index.html'))
  return send(404, join(dist, '404.html'))
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${base}`))
