// Highlighting a multi-megabyte file costs more than it helps; above this the
// editor stays plain text.
import { basicSetup } from 'codemirror'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { defaultHighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { oneDark } from '@codemirror/theme-one-dark'
import { languageById } from './languages.js'

const MAX_HIGHLIGHT_BYTES = 1024 * 1024

const baseTheme = EditorView.theme({
    '&': { height: '100%', fontSize: '14px' },
    '.cm-scroller': {
        fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
        lineHeight: '1.55',
    },
    '.cm-content': { padding: '8px 0' },
    '.cm-gutters': { paddingLeft: '4px' },
})

// Follows the panel tokens so the light theme is not a white hole inside a
// light page, and dark stays on the proven one-dark palette.
const lightTheme = EditorView.theme({
    '&': {
        color: 'var(--gameap-text, #1f2937)',
        backgroundColor: 'var(--gameap-surface, #ffffff)',
    },
    '.cm-content': { caretColor: 'var(--gameap-text, #111827)' },
    '.cm-gutters': {
        backgroundColor: 'var(--gameap-surface, #f8fafc)',
        color: 'var(--gameap-text-muted, #6b7280)',
        borderRight: '1px solid var(--gameap-border, #e5e7eb)',
    },
    '.cm-activeLine': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
    '.cm-activeLineGutter': { backgroundColor: 'rgba(0, 0, 0, 0.06)' },
    '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, .cm-content ::selection': {
        backgroundColor: 'rgba(37, 99, 235, 0.2)',
    },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--gameap-text, #111827)' },
    '.cm-tooltip': {
        backgroundColor: 'var(--gameap-surface, #ffffff)',
        color: 'var(--gameap-text, #111827)',
        border: '1px solid var(--gameap-border, #e5e7eb)',
    },
    '.cm-panels': {
        backgroundColor: 'var(--gameap-surface-raised, #f8fafc)',
        color: 'var(--gameap-text, #111827)',
    },
}, { dark: false })

function isDark() {
    return document.documentElement.classList.contains('dark')
}

function themeFor(dark) {
    return dark ? oneDark : lightTheme
}

/**
 * Creates the CodeMirror view used by the file manager plugin editor.
 *
 * @param {Object}   options
 * @param {HTMLElement} options.parent    container the editor is appended to
 * @param {string}   options.text         file contents
 * @param {string}   options.languageId   resolved language id (see detect.js)
 * @param {Function} options.onSave       called on Ctrl/Cmd+S
 * @param {Function} options.onChange     called when the document changes
 */
export function createEditor({ parent, text, languageId = null, onSave, onChange }) {
    const themeCompartment = new Compartment()
    const wrapCompartment = new Compartment()
    const languageCompartment = new Compartment()

    const initialLanguage = text.length <= MAX_HIGHLIGHT_BYTES
        ? languageById(languageId)
        : null

    const extensions = [
        basicSetup,
        baseTheme,
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        themeCompartment.of(themeFor(isDark())),
        wrapCompartment.of([]),
        languageCompartment.of(initialLanguage ? [initialLanguage] : []),
        EditorState.tabSize.of(4),
        indentUnit.of('    '),
        keymap.of([indentWithTab]),
        EditorView.updateListener.of((update) => {
            if (update.docChanged && typeof onChange === 'function') {
                onChange()
            }
        }),
    ]

    // Keep the file's own line endings instead of rewriting CRLF files as LF.
    if (text.includes('\r\n')) {
        extensions.push(EditorState.lineSeparator.of('\r\n'))
    }

    if (typeof onSave === 'function') {
        extensions.push(
            keymap.of([
                {
                    key: 'Mod-s',
                    preventDefault: true,
                    run: () => {
                        onSave()
                        return true
                    },
                },
            ]),
        )
    }

    const view = new EditorView({
        parent,
        state: EditorState.create({ doc: text, extensions }),
    })

    // The panel switches theme by toggling html.dark / html.light.
    const themeObserver = new MutationObserver(() => {
        view.dispatch({ effects: themeCompartment.reconfigure(themeFor(isDark())) })
    })
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    })

    return {
        view,
        // sliceDoc uses state.lineBreak, so a CRLF file is serialized with
        // CRLF again; doc.toString() would always join with "\n".
        getText: () => view.state.sliceDoc(),
        setLineWrapping(enabled) {
            view.dispatch({
                effects: wrapCompartment.reconfigure(enabled ? EditorView.lineWrapping : []),
            })
        },
        setLanguage(id) {
            const extension = view.state.doc.length <= MAX_HIGHLIGHT_BYTES
                ? languageById(id)
                : null
            view.dispatch({
                effects: languageCompartment.reconfigure(extension ? [extension] : []),
            })
        },
        destroy() {
            themeObserver.disconnect()
            view.destroy()
        },
    }
}
