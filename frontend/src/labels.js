// Language labels shown in the editor bar and menu. Kept free of CodeMirror
// imports so the small /plugins.js bundle can use it without pulling the
// editor in.
import { t } from './i18n.js'
import { detectLanguage } from './detect.js'

const ID_LABELS = {
    json: 'JSON',
    toml: 'TOML',
    yaml: 'YAML',
    xml: 'XML',
    sql: 'SQL',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    powershell: 'PowerShell',
    shell: 'Shell',
    lua: 'Lua',
    dockerfile: 'Dockerfile',
    nginx: 'Nginx',
    batch: 'Batch',
}

const CONFIG_LABELS = {
    properties: 'Properties',
    ini: 'INI',
    cfg: 'Config',
    cnf: 'Config',
    conf: 'Config',
    config: 'Config',
    env: 'Properties',
}

const NAME_CONFIG_LABELS = {
    '.env': 'Properties',
}

function extensionOf(fileName) {
    const lower = String(fileName || '').toLowerCase()
    const dot = lower.lastIndexOf('.')
    return dot === -1 ? '' : lower.slice(dot + 1)
}

export function languageLabel(id, fileName = '') {
    if (!id || id === 'plain') {
        return t('plain')
    }
    if (id === 'config') {
        const lower = String(fileName || '').toLowerCase()
        if (NAME_CONFIG_LABELS[lower]) {
            return NAME_CONFIG_LABELS[lower]
        }
        return CONFIG_LABELS[extensionOf(lower)] ?? 'Config'
    }
    return ID_LABELS[id] ?? t('plain')
}

/**
 * Label for the auto-detected language of a file (content-aware for
 * ambiguous config extensions).
 */
export function languageLabelFor(fileName, content = '') {
    return languageLabel(detectLanguage(fileName, content), fileName)
}

/**
 * Options offered by the editor bar selector. 'plain' disables highlighting.
 */
export function languageOptionsList() {
    return [
        { id: 'json', label: 'JSON' },
        { id: 'yaml', label: 'YAML' },
        { id: 'toml', label: 'TOML' },
        { id: 'config', label: 'Properties / INI' },
        { id: 'batch', label: 'Batch' },
        { id: 'shell', label: 'Shell' },
        { id: 'lua', label: 'Lua' },
        { id: 'xml', label: 'XML' },
        { id: 'sql', label: 'SQL' },
        { id: 'javascript', label: 'JavaScript' },
        { id: 'typescript', label: 'TypeScript' },
        { id: 'powershell', label: 'PowerShell' },
        { id: 'dockerfile', label: 'Dockerfile' },
        { id: 'nginx', label: 'Nginx' },
        { id: 'plain', label: t('plain') },
    ]
}

export function isLanguageId(id) {
    if (id === 'plain') return true
    return languageOptionsList().some((option) => option.id === id)
}
