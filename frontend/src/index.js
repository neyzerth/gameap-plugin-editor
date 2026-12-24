import './styles.css'
import CodeEditor from './CodeEditor.vue'
import { DICT } from './i18n.js'
import { EDITOR_EXTENSIONS } from './detect.js'

const permission = {
    type: 'hasServerPermissions',
    permissions: ['game-server-files'],
}

export const fileEditPlugin = {
    id: __PLUGIN_ID__,
    name: 'Code Editor',
    version: __APP_VERSION__,
    apiVersion: '1.0',
    description: 'CodeMirror editor for the file manager: syntax highlighting, indentation, search and line-ending preservation for JSON, YAML, TOML, Properties/INI, Batch and other config files. Registers fileEditors entries; saves through the panel file manager.',
    author: 'neyzerth',

    translations: DICT,

    fileEditors: [
        {
            id: 'codemirror',
            name: '@:editor_name',
            component: CodeEditor,
            match: { extensions: EDITOR_EXTENSIONS },
            menuLabel: '@:menu_edit',
            menuGroup: 'open',
            width: 'min(1400px, 95vw)',
            checkPermission: permission,
        },
        {
            id: 'codemirror-names',
            name: '@:editor_name',
            component: CodeEditor,
            match: { fileNameRegexp: '^(Dockerfile|dockerfile)$' },
            menuLabel: '@:menu_edit',
            menuGroup: 'open',
            width: 'min(1400px, 95vw)',
            checkPermission: permission,
        },
    ],
}
