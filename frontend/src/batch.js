// Windows batch (.bat / .cmd) tokenizer. @codemirror/legacy-modes ships no
// batch mode, so this covers the common script syntax: REM / :: comments,
// labels, variables (%VAR%, !VAR!, %~dp0, %1, %%i), quoted strings, switches
// and the usual commands/keywords.
const COMMENTS = /^(?:rem(?:\s|$).*|::.*)/i
const LABEL = /^:[A-Za-z0-9_.$-]+/
const WORD = /^[A-Za-z_][A-Za-z0-9_-]*/
const VARIABLE = /^(?:%%[A-Za-z]|![A-Za-z_][A-Za-z0-9_]*!|%[A-Za-z_][A-Za-z0-9_]*(?::[^%\r\n]*)?%|%~[a-zA-Z$]*[0-9]|%[0-9*])/
const QUOTED = /^"[^"]*"/
const SWITCH = /^\/[A-Za-z?][A-Za-z0-9_-]*/
const NUMBER = /^\d+/
const OPERATOR = /^[&|<>()^=@]+/

const KEYWORDS = new Set([
    'rem', 'echo', 'set', 'setlocal', 'endlocal', 'if', 'else', 'for', 'in', 'do',
    'goto', 'call', 'exit', 'pause', 'shift', 'not', 'exist', 'defined', 'errorlevel',
    'cd', 'chdir', 'pushd', 'popd', 'start', 'title', 'path', 'append', 'setx', 'subst',
    'copy', 'xcopy', 'robocopy', 'move', 'ren', 'rename', 'del', 'erase', 'mkdir', 'md',
    'rmdir', 'rd', 'type', 'dir', 'tree', 'attrib', 'cls', 'color', 'chcp', 'date', 'time',
    'timeout', 'choice', 'find', 'findstr', 'more', 'taskkill', 'tasklist', 'wmic', 'where',
    'whoami', 'hostname', 'ver', 'vol', 'verify', 'prompt', 'break', 'assoc', 'ftype',
    'reg', 'sc', 'net', 'ping', 'curl', 'powershell', 'cmd', 'java', 'wine', 'fc', 'sort',
    'diskpart', 'format', 'label', 'mode', 'openfiles', 'recover', 'replace', 'waitfor',
])

export const batch = {
    name: 'batch',

    startState() {
        return { lineStart: true }
    },

    token(stream, state) {
        if (stream.sol()) {
            state.lineStart = true
        }

        if (stream.eatSpace()) return null
        if (stream.eol()) return null

        if (state.lineStart) {
            if (stream.match(COMMENTS)) {
                state.lineStart = false
                return 'comment'
            }
            if (stream.match(LABEL)) {
                state.lineStart = false
                return 'labelName'
            }
            state.lineStart = false
        }

        if (stream.match(QUOTED)) return 'string'
        if (stream.match(VARIABLE)) return 'variableName.special'
        if (stream.match(SWITCH)) return 'string.special'

        const word = stream.match(WORD)
        if (word) {
            return KEYWORDS.has(word[0].toLowerCase()) ? 'keyword' : null
        }

        if (stream.match(NUMBER)) return 'number'
        if (stream.match(OPERATOR)) return 'operator'

        if (stream.match(/^[^\s"&|<>()^=@]+/)) return null

        stream.next()
        return null
    },
}
