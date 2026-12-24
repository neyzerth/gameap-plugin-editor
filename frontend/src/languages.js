import { json } from '@codemirror/lang-json'
import { yaml } from '@codemirror/lang-yaml'
import { xml } from '@codemirror/lang-xml'
import { javascript } from '@codemirror/lang-javascript'
import { sql } from '@codemirror/lang-sql'
import { StreamLanguage } from '@codemirror/language'

import { toml } from '@codemirror/legacy-modes/mode/toml'
import { shell } from '@codemirror/legacy-modes/mode/shell'
import { lua } from '@codemirror/legacy-modes/mode/lua'
import { dockerFile } from '@codemirror/legacy-modes/mode/dockerfile'
import { nginx } from '@codemirror/legacy-modes/mode/nginx'
import { powerShell } from '@codemirror/legacy-modes/mode/powershell'

import { config } from './config.js'
import { batch } from './batch.js'
import { detectLanguage } from './detect.js'

const builders = {
    json: () => json(),
    toml: () => StreamLanguage.define(toml),
    yaml: () => yaml(),
    xml: () => xml(),
    sql: () => sql(),
    javascript: () => javascript(),
    typescript: () => javascript({ typescript: true }),
    powershell: () => StreamLanguage.define(powerShell),
    shell: () => StreamLanguage.define(shell),
    lua: () => StreamLanguage.define(lua),
    dockerfile: () => StreamLanguage.define(dockerFile),
    nginx: () => StreamLanguage.define(nginx),
    config: () => StreamLanguage.define(config),
    batch: () => StreamLanguage.define(batch),
}

/**
 * Builds the CodeMirror language extension for an explicit language id
 * (as returned by detectLanguage or chosen in the editor bar). Unknown,
 * empty and 'plain' ids return null (no highlighting).
 */
export function languageById(id) {
    if (!id || id === 'plain') {
        return null
    }
    const build = builders[id]
    return build ? build() : null
}

/**
 * Resolves the CodeMirror language for a file, using the extension and, for
 * ambiguous config extensions, the file content.
 */
export function languageFor(fileName, content = '') {
    return languageById(detectLanguage(fileName, content))
}

export { detectLanguage }
