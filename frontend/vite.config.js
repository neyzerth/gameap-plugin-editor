import fs from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mergeConfig } from 'vite'
import { createPluginConfig } from '@gameap/plugin-sdk/vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const version = fs.readFileSync(resolve(root, 'VERSION'), 'utf8').trim()
const pluginId = fs.readFileSync(resolve(root, 'PLUGIN_ID'), 'utf8').trim()

// The panel concatenates every plugin bundle into one /plugins.js and imports
// it from a blob URL, so the bundle has to be self-contained: no sibling
// chunks a dynamic import could reach for. CodeMirror lives in the separate
// on-demand build (vite.editor.config.js).
const base = createPluginConfig({
    entry: 'src/index.js',
    name: 'plugin',
    outDir: 'dist',
})

export default mergeConfig(base, {
    define: {
        __APP_VERSION__: JSON.stringify(version),
        __PLUGIN_ID__: JSON.stringify(pluginId),
    },
    build: {
        rollupOptions: {
            output: { inlineDynamicImports: true },
        },
    },
})
