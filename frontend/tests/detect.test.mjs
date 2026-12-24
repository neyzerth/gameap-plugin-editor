import test from 'node:test'
import assert from 'node:assert/strict'
import { detectLanguage } from '../src/detect.js'

test('unambiguous extensions map directly', () => {
    assert.equal(detectLanguage('config.json'), 'json')
    assert.equal(detectLanguage('config.jsonc'), 'json')
    assert.equal(detectLanguage('fml.toml'), 'toml')
    assert.equal(detectLanguage('paper-global.yml'), 'yaml')
    assert.equal(detectLanguage('data.xml'), 'xml')
    assert.equal(detectLanguage('query.sql'), 'sql')
    assert.equal(detectLanguage('app.ts'), 'typescript')
    assert.equal(detectLanguage('start.sh'), 'shell')
    assert.equal(detectLanguage('start.bat'), 'batch')
    assert.equal(detectLanguage('run.cmd'), 'batch')
    assert.equal(detectLanguage('Dockerfile'), 'dockerfile')
    assert.equal(detectLanguage('nginx.conf'), 'nginx')
    assert.equal(detectLanguage('notes.txt'), null)
    assert.equal(detectLanguage(''), null)
})

test('key=value .properties stays on the config mode', () => {
    const content = '#Minecraft server properties\nserver-port=5506\nmotd=Hola mundo\nenable-command-block=false\n'
    assert.equal(detectLanguage('server.properties', content), 'config')
})

test('ambiguous extensions are sniffed from content', () => {
    assert.equal(detectLanguage('weird.properties', '{\n  "name": "Cuervitos",\n  "port": 5506\n}\n'), 'json')
    assert.equal(detectLanguage('app.properties', 'server {\n  listen 80;\n  server_name example;\n}\n'), 'nginx')
    assert.equal(detectLanguage('config.conf', 'server:\n  name: Cuervitos\n  port: 5506\n'), 'yaml')
    assert.equal(detectLanguage('config.cfg', 'server:\n  list:\n    - one\n    - two\n'), 'yaml')
    assert.equal(detectLanguage('extra.conf', 'title = "x"\nports = [25565, 25566]\n'), 'toml')
    assert.equal(detectLanguage('mod.cfg', 'general {\n    # comment\n    B:allowFoo=true\n    I:maxSize=10\n}\n'), 'config')
    assert.equal(detectLanguage('.env', 'SERVER_PORT=5506\n'), 'config')
    assert.equal(detectLanguage('empty.properties', ''), 'config')
})

test('colon-delimited properties are not mistaken for YAML', () => {
    const content = 'name: Cuervitos\nport: 5506\nmotd: Hola mundo\n'
    assert.equal(detectLanguage('custom.properties', content), 'config')
})
