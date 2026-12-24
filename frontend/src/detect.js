// Pure language resolution (no CodeMirror imports): the small /plugins.js
// bundle needs the extension list, while the on-demand editor module turns
// these ids into CodeMirror languages.
export const EDITOR_EXTENSIONS = [
    'json', 'json5', 'jsonc',
    'toml',
    'yaml', 'yml',
    'properties', 'ini', 'cfg', 'cnf', 'conf', 'config', 'env',
    'bat', 'cmd',
    'sh', 'bash',
    'lua',
    'xml', 'plist',
    'sql',
    'js', 'mjs', 'cjs', 'ts',
    'ps1',
    'txt', 'text', 'log', 'out', 'err', 'trace',
    'md', 'markdown', 'html', 'htm', 'css',
]

// Extensions whose extension does not reliably identify the format.
const AMBIGUOUS = new Set(['properties', 'ini', 'cfg', 'cnf', 'conf', 'config', 'env'])

const MODE_BY_EXTENSION = {
    json: 'json',
    json5: 'json',
    jsonc: 'json',
    toml: 'toml',
    yaml: 'yaml',
    yml: 'yaml',
    xml: 'xml',
    plist: 'xml',
    sql: 'sql',
    js: 'javascript',
    mjs: 'javascript',
    cjs: 'javascript',
    ts: 'typescript',
    ps1: 'powershell',
    sh: 'shell',
    bash: 'shell',
    lua: 'lua',
    bat: 'batch',
    cmd: 'batch',
    properties: 'config',
    ini: 'config',
    cfg: 'config',
    cnf: 'config',
    conf: 'config',
    config: 'config',
    env: 'config',
}

const MODE_BY_NAME = {
    dockerfile: 'dockerfile',
    'nginx.conf': 'nginx',
    '.env': 'config',
}

function extensionOf(fileName) {
    const lower = String(fileName || '').toLowerCase()
    const dot = lower.lastIndexOf('.')
    return dot === -1 ? '' : lower.slice(dot + 1)
}

/**
 * Resolves the language id for a file. Unambiguous extensions map straight to
 * a language; ambiguous config extensions (.properties, .ini, .conf, .cfg,
 * .config, .env, .cnf) are sniffed from the content. Returns null for plain
 * text.
 */
export function detectLanguage(fileName, content = '') {
    const lower = String(fileName || '').toLowerCase()

    if (MODE_BY_NAME[lower]) {
        return MODE_BY_NAME[lower]
    }

    const extension = extensionOf(lower)
    const mode = MODE_BY_EXTENSION[extension]
    if (!mode) {
        return null
    }
    if (!AMBIGUOUS.has(extension)) {
        return mode
    }

    return sniffConfig(content)
}

function sniffConfig(content) {
    const text = String(content ?? '').replace(/^\uFEFF/, '').trim()
    if (!text) {
        return 'config'
    }

    if (looksLikeJson(text)) return 'json'
    if (looksLikeNginx(text)) return 'nginx'
    if (looksLikeYaml(text)) return 'yaml'
    if (looksLikeToml(text)) return 'toml'
    return 'config'
}

function looksLikeJson(text) {
    if (!text.startsWith('{') && !text.startsWith('[')) {
        return false
    }
    try {
        JSON.parse(text)
        return true
    } catch {
        return false
    }
}

function looksLikeNginx(text) {
    const head = text.slice(0, 64 * 1024)
    if (!head.includes(';') || !head.includes('{')) {
        return false
    }
    return /^\s*(?:worker_processes|events|http|server|upstream|location|stream|mail)\b[^\n]*\{/m.test(head)
}

function looksLikeYaml(text) {
    const lines = text.slice(0, 64 * 1024).split(/\r?\n/)
    let keyLines = 0
    let indentedKeys = 0
    let listItems = 0
    let assignments = 0

    for (const raw of lines) {
        if (!raw.trim() || /^\s*#/.test(raw)) continue
        if (/^\s*(?:---|\.\.\.)\s*$/.test(raw)) return true
        if (/^\s*-\s+/.test(raw)) {
            listItems++
            continue
        }
        if (/^\s*[^\s#][^=:]*=/.test(raw)) assignments++
        const match = raw.match(/^(\s*)(?:[A-Za-z0-9_."'/-]+):(?:\s+.*|\s*)$/)
        if (match) {
            keyLines++
            if (match[1].length > 0) indentedKeys++
        }
    }

    if (assignments > 0) return false
    if (listItems > 0 && keyLines >= 1) return true
    return keyLines >= 2 && indentedKeys > 0
}

function looksLikeToml(text) {
    const head = text.slice(0, 64 * 1024)
    if (!head.includes('=')) return false
    if (/^\s*\[\[[^\]]+\]\]/m.test(head)) return true
    if (/"""|'''/.test(head)) return true
    if (/^\s*[A-Za-z0-9_."'\- ]+\s*=\s*[\[{]/m.test(head)) return true
    if (/^\s*[A-Za-z0-9_."'\- ]+\s*=\s*\d{4}-\d{2}-\d{2}/m.test(head)) return true
    return false
}
