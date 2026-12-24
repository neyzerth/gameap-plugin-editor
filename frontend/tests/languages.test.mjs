import test from 'node:test'
import assert from 'node:assert/strict'
import { languageFor, languageById } from '../src/languages.js'

test('languageFor returns a CodeMirror extension for supported files', () => {
    for (const name of [
        'config.json',
        'config.jsonc',
        'fml.toml',
        'config.yaml',
        'config.yml',
        'server.properties',
        'mod.ini',
        'server.cfg',
        '.env',
        'start.sh',
        'script.lua',
        'data.xml',
        'query.sql',
        'app.js',
        'app.ts',
        'boot.ps1',
        'start.bat',
        'run.cmd',
        'Dockerfile',
        'nginx.conf',
    ]) {
        assert.ok(languageFor(name), `expected a language for ${name}`)
    }
})

test('ambiguous config extensions pick the language from the content', () => {
    assert.ok(languageFor('weird.properties', '{"a": 1}'))
    assert.ok(languageFor('app.conf', 'server {\n  listen 80;\n}\n'))
    assert.ok(languageFor('server.properties', 'server-port=5506\n'))
})

test('languageFor returns null for plain text and missing names', () => {
    assert.equal(languageFor('notes.txt'), null)
    assert.equal(languageFor('README'), null)
    assert.equal(languageFor(''), null)
    assert.equal(languageFor(null), null)
})

test('explicit language ids resolve to modes or null', () => {
    assert.ok(languageById('config'))
    assert.ok(languageById('batch'))
    assert.ok(languageById('toml'))
    assert.equal(languageById('plain'), null)
    assert.equal(languageById(null), null)
    assert.equal(languageById('nope'), null)
})
