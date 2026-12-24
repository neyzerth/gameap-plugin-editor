import test from 'node:test'
import assert from 'node:assert/strict'
import { DICT } from '../src/i18n.js'

test('translations keep en, es-MX and ru in key parity', () => {
    const en = Object.keys(DICT.en).sort()
    const es = Object.keys(DICT['es-MX']).sort()
    const ru = Object.keys(DICT.ru).sort()
    assert.deepEqual(es, en)
    assert.deepEqual(ru, en)
    assert.equal(DICT.es, DICT['es-MX'])
})

test('every translation is a non-empty string', () => {
    for (const locale of ['en', 'es-MX', 'ru']) {
        for (const [key, value] of Object.entries(DICT[locale])) {
            assert.equal(typeof value, 'string', `${locale}.${key}`)
            assert.ok(value.trim().length > 0, `${locale}.${key} is empty`)
        }
    }
})

test('russian strings are translated, not copied from english', () => {
    // 'auto' is the one legitimately identical string (short for automatic).
    for (const [key, value] of Object.entries(DICT.ru)) {
        if (key === 'auto') continue
        assert.notEqual(value, DICT.en[key], `ru.${key} matches en`)
    }
})
