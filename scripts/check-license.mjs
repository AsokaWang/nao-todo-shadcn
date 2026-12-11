import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const failures = []

function assert(condition, message) {
    if (!condition) failures.push(message)
}

const licensePath = join(root, 'LICENSE')
assert(existsSync(licensePath), 'LICENSE is missing')
if (existsSync(licensePath)) {
    const license = readFileSync(licensePath, 'utf8')
    assert(license.includes('MIT License'), 'LICENSE does not contain MIT License')
    assert(/Copyright \(c\)/.test(license), 'LICENSE has no copyright line')
}

const upstreamPath = join(root, 'UPSTREAM.md')
assert(existsSync(upstreamPath), 'UPSTREAM.md is missing')
if (existsSync(upstreamPath)) {
    const upstream = readFileSync(upstreamPath, 'utf8')
    assert(
        upstream.includes('https://github.com/Nathan3303/nao-todo'),
        'UPSTREAM.md missing upstream URL'
    )
    assert(upstream.includes('ed74ff05'), 'UPSTREAM.md missing upstream commit')
}

const packagesDir = join(root, 'packages')
for (const name of readdirSync(packagesDir)) {
    const manifest = join(packagesDir, name, 'package.json')
    assert(existsSync(manifest), `packages/${name}/package.json is missing`)
    if (!existsSync(manifest)) continue
    const pkg = JSON.parse(readFileSync(manifest, 'utf8'))
    assert(pkg.license === 'MIT', `packages/${name} license is not MIT`)
}

if (failures.length > 0) {
    console.error('[license:check] FAILED:')
    for (const message of failures) console.error(`  - ${message}`)
    process.exit(1)
}

console.log('[license:check] OK: LICENSE + UPSTREAM attribution present, packages marked MIT.')
