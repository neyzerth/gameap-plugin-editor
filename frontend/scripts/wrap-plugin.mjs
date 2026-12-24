// Wrap the Vite lib bundle in a single IIFE so its minified top-level consts
// stay private when the panel concatenates all plugin bundles into
// /plugins.js. The only top-level binding left is the uniquely named export
// (fileEditPlugin). Never use `export default`: two concatenated default
// exports collide ("Identifier '.default' has already been declared").
//
// The emitted shape is asserted by scripts/check-bundle.mjs.
import fs from 'node:fs'

const file = process.argv[2] || 'dist/plugin.js'
const code = fs.readFileSync(file, 'utf8')
const match = code.match(
    /\nexport\s*\{\s*([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*\}\s*;?\s*$/,
)
if (!match) {
    throw new Error(`no single named export found at the end of ${file}`)
}

const local = match[1]
const exported = match[2] || match[1]
if (exported === 'default') {
    throw new Error('export a uniquely named plugin const instead of a default export')
}

const body = code.slice(0, match.index)
fs.writeFileSync(
    file,
    `const ${exported} = (function() {\n${body}\nreturn ${local};\n})();\nexport { ${exported} };\n`,
)
