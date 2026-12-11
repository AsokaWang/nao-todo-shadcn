import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = process.cwd()
const dist = join(root, 'app/dist')
const indexPath = join(dist, 'index.html')

if (!existsSync(indexPath)) {
    console.error('[bundle:report] dist/index.html not found; run build first.')
    process.exit(1)
}

const html = readFileSync(indexPath, 'utf8')
const assets = new Set()
for (const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
    assets.add(match[1].replace(/^\//, ''))
}

let total = 0
const rows = []
for (const asset of assets) {
    const file = join(dist, asset)
    if (!existsSync(file)) continue
    const gzip = gzipSync(readFileSync(file)).length
    total += gzip
    rows.push([asset, gzip])
}

const limit = Number(process.env.BUNDLE_BUDGET_KB || 200) * 1024
console.log('[bundle:report] first-screen assets (index.html references):')
for (const [asset, gzip] of rows.sort((a, b) => b[1] - a[1])) {
    console.log(`  ${asset}: ${(gzip / 1024).toFixed(2)} kB gzip`)
}
console.log(
    `[bundle:report] total ${(total / 1024).toFixed(2)} kB gzip / budget ${(limit / 1024).toFixed(0)} kB`
)
if (total > limit) {
    console.warn('[bundle:report] WARNING: first-screen gzip exceeds budget; document the reason.')
}
