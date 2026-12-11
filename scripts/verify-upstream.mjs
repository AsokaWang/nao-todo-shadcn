import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const UPSTREAM_URL = process.env.UPSTREAM_URL || 'https://github.com/Nathan3303/nao-todo.git'
const UPSTREAM_COMMIT = process.env.UPSTREAM_COMMIT || 'ed74ff05eacef76e3b9f54d68b353ce5e2421bb5'
const PACKAGES = [
    'kernel',
    'shared',
    'domain-base',
    'domain-built-in-project',
    'domain-identity',
    'domain-pomodoro',
    'domain-project',
    'domain-tag',
    'domain-task',
    'infrastructure'
]
const SKIP_DIRS = new Set(['__tests__', 'node_modules', 'components'])
const SKIP_FILES = new Set(['tsconfig.json'])

const root = process.cwd()
const failures = []

const walk = (dir, base = dir, out = []) => {
    for (const entry of readdirSync(dir)) {
        if (SKIP_DIRS.has(entry)) continue
        const full = join(dir, entry)
        if (statSync(full).isDirectory()) walk(full, base, out)
        else {
            const rel = relative(base, full)
            if (!SKIP_FILES.has(rel)) out.push(rel)
        }
    }
    return out
}

const normalizeJson = (file, isDomain) => {
    const json = JSON.parse(readFileSync(file, 'utf8'))
    if (isDomain && json.license === 'MIT') delete json.license
    return JSON.stringify(json, Object.keys(json).sort(), 2)
}

const sameFile = (upstreamFile, localFile, rel, pkg) => {
    if (rel === 'package.json') {
        const isDomain = pkg.startsWith('domain-')
        const a = normalizeJson(upstreamFile, isDomain)
        const b = normalizeJson(localFile, isDomain)
        return a === b
    }
    return readFileSync(upstreamFile).equals(readFileSync(localFile))
}

const tmp = mkdtempSync(join(tmpdir(), 'nao-todo-upstream-'))
try {
    execFileSync('git', ['init', '-q'], { cwd: tmp })
    execFileSync('git', ['remote', 'add', 'origin', UPSTREAM_URL], { cwd: tmp })
    execFileSync('git', ['fetch', '-q', '--depth', '1', 'origin', UPSTREAM_COMMIT], {
        cwd: tmp,
        stdio: 'inherit'
    })
    execFileSync('git', ['checkout', '-q', 'FETCH_HEAD'], { cwd: tmp, stdio: 'inherit' })
} catch {
    console.error('[verify:upstream] FAILED: cannot fetch upstream commit', UPSTREAM_COMMIT)
    process.exit(1)
}

for (const pkg of PACKAGES) {
    const upstreamPkg = join(tmp, 'packages', pkg)
    const localPkg = join(root, 'packages', pkg)
    if (!existsSync(localPkg)) {
        failures.push(`missing local package: packages/${pkg}`)
        continue
    }
    const upstreamFiles = new Set(walk(upstreamPkg))
    const localFiles = new Set(walk(localPkg))

    for (const rel of upstreamFiles) {
        if (!localFiles.has(rel)) {
            failures.push(`packages/${pkg}/${rel}: missing locally`)
            continue
        }
        if (!sameFile(join(upstreamPkg, rel), join(localPkg, rel), rel, pkg)) {
            failures.push(`packages/${pkg}/${rel}: content differs from upstream`)
        }
    }
    for (const rel of localFiles) {
        if (!upstreamFiles.has(rel)) failures.push(`packages/${pkg}/${rel}: not present upstream`)
    }
}

if (failures.length > 0) {
    console.error('[verify:upstream] FAILED: copied packages differ from upstream')
    for (const item of failures) console.error(`  - ${item}`)
    process.exit(1)
}

console.log(
    `[verify:upstream] OK: ${PACKAGES.length} copied packages match upstream ${UPSTREAM_COMMIT.slice(0, 8)} (tests/components/tsconfig excluded; domain license metadata normalized).`
)
