import test from 'node:test'
import assert from 'node:assert/strict'
import { languageLabelFor, languageLabel, languageOptionsList } from '../src/labels.js'

test('language labels by extension', () => {
    assert.equal(languageLabelFor('config.json'), 'JSON')
    assert.equal(languageLabelFor('fml.toml'), 'TOML')
    assert.equal(languageLabelFor('paper-global.yml'), 'YAML')
    assert.equal(languageLabelFor('server.properties'), 'Properties')
    assert.equal(languageLabelFor('server.ini'), 'INI')
    assert.equal(languageLabelFor('start.sh'), 'Shell')
    assert.equal(languageLabelFor('start.bat'), 'Batch')
    assert.equal(languageLabelFor('run.cmd'), 'Batch')
    assert.equal(languageLabelFor('kubejs.js'), 'JavaScript')
    assert.equal(languageLabelFor('data.ts'), 'TypeScript')
    assert.equal(languageLabelFor('boot.ps1'), 'PowerShell')
})

test('language labels by name', () => {
    assert.equal(languageLabelFor('Dockerfile'), 'Dockerfile')
    assert.equal(languageLabelFor('nginx.conf'), 'Nginx')
    assert.equal(languageLabelFor('.env'), 'Properties')
})

test('ambiguous config labels follow the content sniff', () => {
    assert.equal(languageLabelFor('weird.properties', '{"a": 1}'), 'JSON')
    assert.equal(languageLabelFor('app.conf', 'server {\n  listen 80;\n}\n'), 'Nginx')
    assert.equal(languageLabelFor('config.cfg', 'server:\n  name: Cuervitos\n'), 'YAML')
    assert.equal(languageLabelFor('mod.cfg', 'general {\n  B:foo=true\n}\n'), 'Config')
})

test('unknown or missing names fall back to plain text', () => {
    assert.equal(languageLabelFor('notes.unknown'), 'Plain text')
    assert.equal(languageLabelFor('README'), 'Plain text')
    assert.equal(languageLabelFor(''), 'Plain text')
})

test('explicit language ids and fallbacks', () => {
    assert.equal(languageLabel('toml', 'anything.properties'), 'TOML')
    assert.equal(languageLabel('plain', 'config.json'), 'Plain text')
    assert.equal(languageLabel('config', 'app.conf'), 'Config')
    assert.equal(languageLabel(null, 'x'), 'Plain text')
})

test('selector options cover the config and batch languages', () => {
    const ids = languageOptionsList().map((option) => option.id)
    for (const id of ['json', 'yaml', 'toml', 'config', 'batch', 'plain']) {
        assert.ok(ids.includes(id), `missing ${id}`)
    }
})
