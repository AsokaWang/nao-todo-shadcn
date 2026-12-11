#!/usr/bin/env node
// Contrast pair audit for nao-todo-shadcn (independent from upstream scripts/contrast-audit.mjs).
// Reads scripts/contrast-pairs.json (transcribed from M2 design doc §7, the single source of truth).
// Any pair whose computed WCAG contrast ratio is below its threshold fails the audit (exit 1).
// Also cross-checks theme CSS variables (app/src/assets/tailwind.css) against the pair table:
//   - var defined as hex and mismatching the table  -> FAIL (drift)
//   - var missing or not hex (placeholder tokens)   -> noted, not failed (tokens not landed yet)
//
// Usage:
//   node scripts/contrast-audit.mjs [path/to/contrast-pairs.json]

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const projectRoot = join(here, '..')
const pairsPath = process.argv[2] ? resolve(process.argv[2]) : join(here, 'contrast-pairs.json')
const themeCssPath =
    process.env.CONTRAST_AUDIT_CSS || join(projectRoot, 'app/src/assets/tailwind.css')

if (!existsSync(pairsPath)) {
    console.error(`[contrast:audit] FAILED: pair table not found: ${pairsPath}`)
    process.exit(1)
}

const table = JSON.parse(readFileSync(pairsPath, 'utf8'))
if (!Array.isArray(table.pairs) || table.pairs.length === 0) {
    console.error('[contrast:audit] FAILED: pair table is empty')
    process.exit(1)
}

// WCAG 2.x relative luminance / contrast ratio (sRGB)
function srgbToLinear(c) {
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function luminance(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
    if (!m) throw new Error(`invalid hex color: ${hex}`)
    const n = parseInt(m[1], 16)
    const r = srgbToLinear(((n >> 16) & 255) / 255)
    const g = srgbToLinear(((n >> 8) & 255) / 255)
    const b = srgbToLinear((n & 255) / 255)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(hexA, hexB) {
    const la = luminance(hexA)
    const lb = luminance(hexB)
    const [hi, lo] = la >= lb ? [la, lb] : [lb, la]
    return (hi + 0.05) / (lo + 0.05)
}

// --- Threshold checks -------------------------------------------------------
const failures = []
const failureSet = new Set()
const warnings = []
let checked = 0

function fail(msg) {
    if (failureSet.has(msg)) return
    failureSet.add(msg)
    failures.push(msg)
}

for (const p of table.pairs) {
    const id = `${p.theme} r${p.row} ${p.label}`
    let ratio
    try {
        ratio = contrast(p.fg, p.bg)
    } catch (err) {
        fail(`${id}: ${err.message}`)
        continue
    }
    checked++
    const value = Math.round(ratio * 100) / 100
    if (ratio < p.threshold) {
        fail(`${id}: ${value} < threshold ${p.threshold} (${p.fg} on ${p.bg})`)
    }
    if (typeof p.declared === 'number' && !p.approx && Math.abs(ratio - p.declared) > 0.1) {
        warnings.push(`${id}: computed ${value} vs declared ${p.declared} (delta > 0.1, verify transcription)`)
    }
}

// --- Theme CSS drift check --------------------------------------------------
// Locate a top-level selector block (e.g. ":root {" / ".dark {") so that
// occurrences inside at-rules (e.g. `@custom-variant dark (.dark *)`) are ignored.
function parseThemeVars(css, selector) {
    const vars = {}
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`(?:^|\\n)[ \\t]*${escaped}[ \\t]*\\{`, 'm')
    const match = re.exec(css)
    if (!match) return vars
    const start = match.index + match[0].length - 1
    let depth = 0
    let end = start
    for (let i = start; i < css.length; i++) {
        if (css[i] === '{') depth++
        else if (css[i] === '}') {
            depth--
            if (depth === 0) {
                end = i
                break
            }
        }
    }
    const block = css.slice(start + 1, end)
    const re2 = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi
    let m
    while ((m = re2.exec(block)) !== null) {
        vars[m[1]] = m[2].trim()
    }
    return vars
}

let cssDriftChecked = 0
const driftSeen = new Set()
if (existsSync(themeCssPath)) {
    const css = readFileSync(themeCssPath, 'utf8')
    const themeVars = {
        light: parseThemeVars(css, ':root'),
        dark: parseThemeVars(css, '.dark'),
    }
    const pending = new Set()
    for (const p of table.pairs) {
        const scope = themeVars[p.theme] || {}
        for (const [role, varName, tableHex] of [
            ['fg', p.fgVar, p.fg],
            ['bg', p.bgVar, p.bg],
        ]) {
            if (!varName) continue
            const key = `--${varName}`
            const raw = scope[key]
            if (raw === undefined) {
                pending.add(`${p.theme} ${key} (missing)`)
                continue
            }
            const hexMatch = /^#([0-9a-f]{6})$/i.exec(raw)
            if (!hexMatch) {
                pending.add(`${p.theme} ${key} (= ${raw.slice(0, 40)}, not hex yet)`)
                continue
            }
            cssDriftChecked++
            const cssHex = `#${hexMatch[1].toUpperCase()}`
            const tblHex = tableHex.toUpperCase()
            const driftKey = `${p.theme} ${key}`
            if (cssHex !== tblHex && !driftSeen.has(driftKey)) {
                driftSeen.add(driftKey)
                fail(`drift ${driftKey}: CSS ${cssHex} != pair table ${tblHex} (first seen row ${p.row})`)
            }
        }
    }
    if (pending.size > 0) {
        console.log(
            `[contrast:audit] note: ${pending.size} theme var(s) not yet hex tokens (skeleton placeholder) — drift check skipped for them:`
        )
        for (const entry of [...pending].sort()) console.log(`    - ${entry}`)
    }
} else {
    console.log(`[contrast:audit] note: theme CSS not found at ${themeCssPath}, drift check skipped`)
}

// --- Report -----------------------------------------------------------------
const rows = table.pairs.length
console.log(
    `[contrast:audit] source: ${pairsPath} (${table.source || 'no source annotation'})`
)
console.log(
    `[contrast:audit] ${rows} pair rows / ${checked} contrast checks / ${cssDriftChecked} css drift checks`
)

for (const w of warnings) console.warn(`[contrast:audit] WARN  ${w}`)

if (failures.length > 0) {
    console.error(`[contrast:audit] FAILED (${failures.length}):`)
    for (const f of failures) console.error(`  - ${f}`)
    process.exit(1)
}

console.log(`[contrast:audit] OK: all ${checked} checks passed (text >= 4.5, graphic/control >= 3).`)
