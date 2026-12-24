// Loose config tokenizer for .properties / .ini / .cfg / .conf / .env files
// that are not JSON, YAML, TOML or nginx (see detect.js). The legacy
// `properties` mode only emits `def` / `quote`, which one-dark does not style,
// so keys and values ended up plain. This mode returns real highlight tags:
// propertyName, string, number, bool, comment, heading, operator.
const SECTION = /^\[.*$/
const LINE_COMMENT = /^(?:#|;|!|\/\/).*/
const FORGE_TYPED_KEY = /^[BISDF]:[A-Za-z0-9_.-]+(?=\s*=)/
const KEY = /^(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^\s=:{}\[\],;]+)/
const QUOTED = /^(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/
const VARIABLE = /^(?:%[A-Za-z_][A-Za-z0-9_]*%|\$\{[^}\s]+\}|\$[A-Za-z_][A-Za-z0-9_]*)/
const NUMBER = /^-?(?:0x[0-9a-f]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/i
const BOOL = /^(?:true|false|null|yes|no|on|off)\b/i
const INLINE_COMMENT = /^(?:#|;|\/\/).*/
const INCLUDE = /^include\b/i

export const config = {
    name: 'config',

    startState() {
        return { stage: 'start', seenValue: false }
    },

    token(stream, state) {
        if (stream.sol()) {
            state.stage = 'start'
            state.seenValue = false
        }

        if (stream.eatSpace()) return null
        if (stream.eol()) return null

        if (state.stage === 'start') {
            if (stream.match(LINE_COMMENT)) return 'comment'
            if (stream.match(SECTION)) return 'heading'
            if (stream.match(/^[}\]]/)) return 'operator'
            if (stream.match(INCLUDE)) {
                state.stage = 'start'
                return 'keyword'
            }
            if (stream.match(FORGE_TYPED_KEY)) {
                state.stage = 'afterKey'
                return 'propertyName'
            }
            if (stream.match(KEY)) {
                state.stage = 'afterKey'
                return 'propertyName'
            }
            if (stream.match(/^[=:{}\[\],]/)) return 'operator'
            stream.next()
            return null
        }

        if (state.stage === 'afterKey') {
            if (stream.match(/^[=:]/)) {
                state.stage = 'value'
                return 'operator'
            }
            if (stream.match(/^\{/)) {
                state.stage = 'start'
                return 'operator'
            }
            if (stream.match(/^[}\],]/)) {
                state.stage = 'start'
                return 'operator'
            }
            // A bare word after a key (e.g. `daemon on`) is a value.
            state.stage = 'value'
        }

        // state.stage === 'value'
        if (state.seenValue && stream.match(INLINE_COMMENT)) return 'comment'
        if (stream.match(BOOL)) {
            state.seenValue = true
            return 'bool'
        }
        if (stream.match(NUMBER)) {
            state.seenValue = true
            return 'number'
        }
        if (stream.match(QUOTED)) {
            state.seenValue = true
            return 'string'
        }
        if (stream.match(VARIABLE)) {
            state.seenValue = true
            return 'variableName.special'
        }
        if (stream.match(/^[,{}\[\]]/)) return 'operator'
        if (stream.match(/^[^,{}\[\]]+/)) {
            state.seenValue = true
            return 'string'
        }

        stream.next()
        return null
    },
}
