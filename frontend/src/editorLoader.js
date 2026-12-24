// Loads the CodeMirror module served by the plugin at
// /api/plugins/<PLUGIN_ID>/editor-module. Fetched with the panel's auth token
// (the route is RequiresAuth) and imported from a blob URL, because the panel
// has no public static URL for plugin assets. The module namespace is cached
// for the lifetime of the page; a failed attempt is retried on the next open.
//
// PLUGIN_ID must be a canonical base32 id (validated at build time): the
// panel normalizes the URL segment with CompactPluginID(ParsePluginID(id))
// before extracting the plugin path. The route has no ".js" suffix because
// the panel's route validator rejects dots in plugin route paths.
// __PLUGIN_ID__ and __APP_VERSION__ are injected by vite.config.js.
const MODULE_URL = `/api/plugins/${__PLUGIN_ID__}/editor-module?v=${encodeURIComponent(__APP_VERSION__)}`

let modulePromise = null

export function loadEditorModule() {
    if (!modulePromise) {
        modulePromise = fetchEditorModule().catch((err) => {
            modulePromise = null
            throw err
        })
    }

    return modulePromise
}

async function fetchEditorModule() {
    const token = localStorage.getItem('auth_token')
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    const response = await fetch(MODULE_URL, {
        credentials: 'include',
        headers,
    })

    if (!response.ok) {
        throw new Error(`editor module request failed: HTTP ${response.status}`)
    }

    const code = await response.text()
    const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }))

    try {
        return await import(/* @vite-ignore */ url)
    } finally {
        URL.revokeObjectURL(url)
    }
}
