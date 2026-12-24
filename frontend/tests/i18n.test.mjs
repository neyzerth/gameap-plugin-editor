import test from 'node:test'
import assert from 'node:assert/strict'
import { DICT } from '../src/i18n.js'

test('translations keep en and es-MX in key parity', () => {
    const en = Object.keys(DICT.en).sort()
    const es = Object.keys(DICT['es-MX']).sort()
    assert.deepEqual(es, en)
    assert.equal(DICT.es, DICT['es-MX'])
})

test('every translation is a non-empty string', () => {
    for (const locale of ['en', 'es-MX']) {
        for (const [key, value] of Object.entries(DICT[locale])) {
            assert.equal(typeof value, 'string', `${locale}.${key}`)
            assert.ok(value.trim().length > 0, `${locale}.${key} is empty`)
        }
    }
})
