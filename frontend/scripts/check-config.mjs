// Build-time guard: one VERSION / PLUGIN_ID source of truth, a matching
// package.json, and a plugin id that survives the panel's
// CompactPluginID(ParsePluginID(id)) normalization (canonical base32).
import fs from 'node:fs'
import path from 'node:path'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..', '..')
const problems = []

const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim()
const pluginId = fs.readFileSync(path.join(root, 'PLUGIN_ID'), 'utf8').trim()
const pkg = JSON.parse(fs.readFileSync(resolve(here, '..', 'package.json'), 'utf8'))

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(version)) {
    problems.push(`VERSION is not semver: ${JSON.stringify(version)}`)
}
if (pkg.version !== version) {
    problems.push(`frontend/package.json version (${pkg.version}) != VERSION (${version})`)
}

// Canonical base32 lowercase, no padding, 1..8 decoded bytes (same contract as
// pkg/plugin/id.go): decode must succeed and re-encoding the bytes must give
// back the exact id. "editor" fails here (the panel would normalize it).
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567'
function base32RoundTrip(id) {
    if (!/^[a-z2-7]+$/.test(id)) return false
    const bytes = []
    let acc = 0
    let bits = 0
    for (const ch of id) {
        acc = (acc << 5) | ALPHABET.indexOf(ch)
        bits += 5
        while (bits >= 8) {
            bits -= 8
            bytes.push((acc >>> bits) & 0xff)
        }
    }
    if (bits > 0 && (acc & ((1 << bits) - 1)) !== 0) return false
    if (bytes.length < 1 || bytes.length > 8) return false

    let out = ''
    let buf = 0
    let nbits = 0
    for (const byte of bytes) {
        buf = (buf << 8) | byte
        nbits += 8
        while (nbits >= 5) {
            nbits -= 5
            out += ALPHABET[(buf >>> nbits) & 31]
        }
    }
    if (nbits > 0) out += ALPHABET[(buf << (5 - nbits)) & 31]
    return out === id
}

if (!base32RoundTrip(pluginId)) {
    problems.push(
        `PLUGIN_ID ${JSON.stringify(pluginId)} is not a canonical base32 id ` +
            '(CompactPluginID(ParsePluginID(id)) must equal id)',
    )
}

if (problems.length) {
    for (const problem of problems) console.error(`config check: ${problem}`)
    process.exit(1)
}
console.log(`config check ok: id=${pluginId} version=${version}`)
