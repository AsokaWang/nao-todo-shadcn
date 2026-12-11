import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, extname } from 'node:path'

const root = process.cwd()
const SOURCE_DIRS = ['app/src', 'packages']
const SOURCE_EXT = new Set(['.ts', '.vue', '.css', '.json', '.mjs', '.js'])
const DIST_DIR = 'app/dist'
const failures = []

function walk(dir, visit) {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir)) {
        if (entry === 'node_modules' || entry === 'dist') continue
        const full = join(dir, entry)
        if (statSync(full).isDirectory()) walk(full, visit)
        else visit(full)
    }
}

for (const dir of SOURCE_DIRS) {
    walk(join(root, dir), (file) => {
        if (!SOURCE_EXT.has(extname(file))) return
        const text = readFileSync(file, 'utf8')
        if (text.includes('nue-ui')) failures.push(file)
    })
}

if (existsSync(join(root, 'pnpm-lock.yaml'))) {
    const lock = readFileSync(join(root, 'pnpm-lock.yaml'), 'utf8')
    if (lock.includes('nue-ui')) failures.push('pnpm-lock.yaml')
}

if (existsSync(join(root, DIST_DIR))) {
    walk(join(root, DIST_DIR), (file) => {
        if (!['.js', '.css', '.html'].includes(extname(file))) return
        const text = readFileSync(file, 'utf8')
        if (text.includes('nue-ui')) failures.push(file)
    })
}

if (failures.length > 0) {
    console.error('[check:no-nue-ui] FAILED. nue-ui references found:')
    for (const file of failures) console.error(`  - ${file}`)
    process.exit(1)
}

console.log('[check:no-nue-ui] OK: no nue-ui in source, lockfile or build output.')
