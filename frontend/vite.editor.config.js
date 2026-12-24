import { defineConfig } from 'vite'

// Second build: the CodeMirror module the plugin serves from its own HTTP
// route and the editor component imports on demand. No externals and no
// sibling chunks: the browser receives one self-contained ES module.
export default defineConfig({
    build: {
        lib: {
            entry: 'src/editorEntry.js',
            formats: ['es'],
            fileName: () => 'editor.js',
        },
        outDir: 'dist',
        emptyOutDir: false,
        rollupOptions: {
            output: { inlineDynamicImports: true },
        },
    },
})
