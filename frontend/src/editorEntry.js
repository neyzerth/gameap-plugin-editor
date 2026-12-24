// Entry of the on-demand editor module served by the plugin's /editor.js
// route. It is loaded with import() the first time a file editor opens, so
// the small plugin bundle in /plugins.js does not carry CodeMirror.
export { createEditor } from './createEditor.js'
