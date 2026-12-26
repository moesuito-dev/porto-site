// Fails when a name that must never be on the site is in what gets published (dist/). The names are kept as
// hashes, because this file is public too. To add one: node scripts/check-names.mjs --hash "the name"
//
//   npm run build && npm run test:names
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const hash = (word) => createHash('sha256').update(word).digest('hex').slice(0, 16)
/** Lower case, letters and digits only: "The Name" and "the-name" are the same. */
const plain = (word) => word.toLowerCase().replace(/[^a-z0-9]/g, '')

const never = new Set([
  'da8e7d4da78a3374', '21665ca201d4070f', '21f4014ae6119ef3', 'b39a60f59bbf47bd', 'd84e17646b2c5ab7',
  '73bcfda9ec2a07f4', '853827440ed04535', 'e11a653a3f7a133f', 'dea7cd279319a43d', '396247c768735ac6',
  '80ffa1a2305a5f92', '77f17d47f27689dd', '776581edab473928', '861a59ab8affe8eb', '72553a4b7d990315',
  '6a27fe1e3d58fbbe', '0f47dd87cde8f88e', 'a258ea5dca9b0070', '82134acdb6d3862e', '060305ba2bbd5593',
  'b6d5ee9d665b412e', '06b9a6eacd7a77b9', '6326e0e8cfdaab9a', 'c513b2e83a4e357b', '2f79ea1c7f67edb1',
])

/** Every word of a text, and every two and three words in a row: names have spaces and hyphens in them. */
export function found(text, names = never) {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  const out = new Set()
  for (let i = 0; i < words.length; i++) {
    for (let n = 1; n <= 3 && i + n <= words.length; n++) {
      // Single letters are the names of variables in the built code, not the words of a name.
      if (n > 1 && (words[i].length < 2 || words[i + n - 1].length < 2)) break
      const word = words.slice(i, i + n).join('')
      if (word.length > 2 && names.has(hash(word))) out.add(words.slice(i, i + n).join(' '))
    }
  }
  return [...out]
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv[2] === '--hash') {
    for (const name of process.argv.slice(3)) console.log(hash(plain(name)))
  } else {
    const dist = fileURLToPath(new URL('../dist/', import.meta.url))
    let bad = 0
    const files = readdirSync(dist, { recursive: true }).map((f) => f.replaceAll('\\', '/'))
    for (const file of files) {
      const text = /\.(html|js|css|svg|txt|json)$/.test(file) ? readFileSync(dist + file, 'utf8') : ''
      for (const name of [...found(file), ...found(text)]) {
        console.log(`FAIL  ${file}: "${name}"`)
        bad++
      }
    }
    console.log(bad ? `${bad} name(s) that must not be on the site` : `check-names: ${files.length} files, none of the ${never.size} names`)
    process.exitCode = bad ? 1 : 0
  }
}
