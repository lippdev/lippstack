// Run the real CLI in disposable projects and homes, never against an agent's notes.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync,
  renameSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../plugins/eng-skills/skills/brainmaxxing/scripts/vault.mjs', import.meta.url))
const topic = 'decisions/filter-history'
const note = '# Filtros\n\n- Voltar mantém a seleção.\n'

function fixture(t) {
  // Windows TEMP may use an 8.3 alias. Match the vault's native path resolution.
  const dir = realpathSync.native(mkdtempSync(join(tmpdir(), 'brain test ')))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const home = join(dir, 'home')
  const project = join(dir, 'catálogo local')
  mkdirSync(home)
  mkdirSync(join(project, '.git'), { recursive: true })
  const env = { HOME: home, USERPROFILE: home }
  function run(args, input, cwd = project) {
    const result = spawnSync(process.execPath, [script, ...args], { cwd, env, input, encoding: 'utf8' })
    assert.ifError(result.error)
    return result
  }
  function ok(args, input, cwd) {
    const result = run(args, input, cwd)
    assert.equal(result.status, 0, result.stderr)
    return result.stdout
  }
  const vault = ok(['path']).trim()
  assert.ok(dirname(vault) === join(home, '.lippstack', 'brainmaxxing'),
    'The vault must be directly under the disposable home’s Brainmaxxing directory')
  return { home, project, env, run, ok, vault, file: join(vault, topic + '.md') }
}

test('read-only operations leave an empty project and home unchanged', t => {
  const { home, project, run, ok } = fixture(t)
  assert.equal(ok(['list']), '')
  assert.equal(run(['read', topic]).status, 1)
  assert.deepEqual(readdirSync(home), [])
  assert.deepEqual(readdirSync(project), ['.git'])
})

test('a later session in a subdirectory recalls the note, a sibling checkout does not', t => {
  const { home, project, ok, file } = fixture(t)
  const sub = join(project, 'src')
  mkdirSync(sub)
  assert.equal(ok(['save', topic], note), 'Saved\n')
  assert.equal(ok(['save', topic], note), 'Unchanged\n')
  assert.ok(ok(['read', topic], undefined, sub).endsWith(note))
  assert.equal(ok(['list'], undefined, sub), '- [[' + topic + ']]\n')
  const other = join(home, 'catálogo local')
  mkdirSync(other)
  writeFileSync(join(other, '.git'), 'gitdir: ../checkout')
  assert.equal(ok(['list'], undefined, other), '')
  assert.deepEqual(readdirSync(project).sort(), ['.git', 'src'])
  if (process.platform !== 'win32') {
    assert.equal(statSync(file).mode & 0o777, 0o600)
    assert.equal(statSync(dirname(file)).mode & 0o777, 0o700)
  }
})

test('the live index ignores unrelated files and never replaces a manual index', t => {
  const { vault, ok, file } = fixture(t)
  ok(['save', topic], note)
  ok(['save', 'codebase/search'], '# Search')
  const index = join(vault, 'index.md')
  writeFileSync(index, 'Handwritten description')
  assert.equal(ok(['list']), '- [[codebase/search]]\n- [[' + topic + ']]\n')
  unlinkSync(file)
  assert.equal(ok(['list']), '- [[codebase/search]]\n')
  assert.equal(readFileSync(index, 'utf8'), 'Handwritten description')
})

test('a replacement checkout at the same path does not inherit the old project notes', t => {
  const { project, ok, run } = fixture(t)
  ok(['save', topic], note)
  renameSync(join(project, '.git'), join(project, 'previous-git'))
  mkdirSync(join(project, '.git'))
  assert.equal(ok(['list']), '')
  assert.equal(run(['read', topic]).status, 1)
  rmSync(join(project, '.git'), { recursive: true })
  renameSync(join(project, 'previous-git'), join(project, '.git'))
  assert.ok(ok(['read', topic]).endsWith(note))
})

test('a stale revision cannot overwrite another edit or recreate a removed note', t => {
  const { run, ok, file } = fixture(t)
  ok(['save', topic], note)
  const revision = ok(['read', topic]).split('\n')[0].split(' ')[1]
  const latest = '# Revised\n'
  assert.equal(ok(['save', topic, revision], latest), 'Saved\n')
  assert.equal(run(['save', topic], note).status, 1)
  assert.equal(run(['save', topic, revision], note).status, 1)
  assert.equal(readFileSync(file, 'utf8'), latest)
  unlinkSync(file)
  assert.equal(run(['save', topic, revision], note).status, 1)
  assert.equal(existsSync(file), false)
})

test('concurrent writers leave one complete note and respect an interrupted write', async t => {
  const { ok, run, project, env, file } = fixture(t)
  const inputs = [note, '# Other decision\n']
  const codes = await Promise.all(inputs.map(input => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, 'save', topic], { cwd: project, env })
    child.on('error', reject)
    child.on('close', resolve)
    child.stdin.end(input)
  })))
  assert.deepEqual([...codes].sort(), [0, 1])
  const winner = inputs[codes.indexOf(0)]
  assert.equal(readFileSync(file, 'utf8'), winner)
  assert.equal(existsSync(file + '.writing'), false)
  writeFileSync(file + '.writing', 'partial')
  assert.equal(run(['save', topic], '# Retry').status, 1)
  assert.equal(readFileSync(file + '.writing', 'utf8'), 'partial')
  assert.equal(readFileSync(file, 'utf8'), winner)
  assert.equal(ok(['list']), '- [[' + topic + ']]\n')
})

test('invalid paths and obvious credentials fail without persisting or echoing the input', t => {
  const { home, run } = fixture(t)
  for (const id of ['../other', 'plans/../outside', 'plans/abc\\def', 'decisions/CON', 'plans/aux', 'secrets/id', 'plans/']) {
    assert.equal(run(['save', id], note).status, 1)
  }
  for (const input of ['   ', 'password=synthetic-example', 'Authorization: Bearer synthetic-example', '-----BEGIN PRIVATE KEY-----']) {
    const result = run(['save', topic], input)
    assert.equal(result.status, 1)
    assert.ok(!result.stderr.includes(input))
    assert.equal(result.stdout, '')
  }
  assert.deepEqual(readdirSync(home), [])
})

test('refuse redirected folders and hard-linked files on both read and write', t => {
  const { home, project, vault, file, ok, run } = fixture(t)
  const target = join(home, 'private.md')
  writeFileSync(target, 'unrelated')
  ok(['save', topic], note)
  unlinkSync(file)
  linkSync(target, file)
  assert.equal(ok(['list']), '')
  writeFileSync(join(project, 'elsewhere.md'), 'unrelated')
  symlinkSync(project, join(vault, 'plans'), 'junction')
  for (const id of [topic, 'plans/elsewhere']) {
    const result = run(['read', id])
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.equal(run(['save', id], note).status, 1)
  }
  const list = run(['list'])
  assert.equal(list.status, 1)
  assert.equal(list.stdout, '')
  assert.equal(readFileSync(target, 'utf8'), 'unrelated')
  assert.equal(readFileSync(join(project, 'elsewhere.md'), 'utf8'), 'unrelated')
})

test('refuse a vault under version control, including a nested section', t => {
  const { home, project, vault, run, ok } = fixture(t)
  mkdirSync(join(home, '.git'))
  assert.equal(run(['save', topic], note).status, 1)
  assert.deepEqual(readdirSync(home), ['.git'])
  rmSync(join(home, '.git'), { recursive: true })
  ok(['save', topic], note)
  mkdirSync(join(vault, 'plans', '.git'), { recursive: true })
  assert.equal(run(['save', 'plans/test'], note).status, 1)
  assert.deepEqual(readdirSync(join(vault, 'plans')), ['.git'])
  assert.deepEqual(readdirSync(project), ['.git'])
})

test('a manually added credential is refused without exposing the note', t => {
  const { ok, run, file } = fixture(t)
  ok(['save', topic], note)
  writeFileSync(file, '{"apiKey": "synthetic-example"}')
  const result = run(['read', topic])
  assert.equal(result.status, 1)
  assert.equal(result.stdout, '')
  assert.doesNotMatch(result.stderr, /synthetic-example/)
})

const hash = values => createHash('sha256').update(JSON.stringify(values)).digest('hex')
function route({ environmentId = 'demo-device', groupId = 'demo-group', threadId = 'demo:chat:one',
  product = hash(['lipp-product-v1', 'demo-product']) } = {}) {
  const binding = hash(['lipp-captain-v1', product, environmentId, groupId, threadId])
  return { environmentId, groupId, threadId, product, binding }
}
const scope = route()
const enable = { consent: 'enable', autoDecisions: false }
const save = { consent: 'save', text: note }
const request = (data = {}, identity = scope) => JSON.stringify({ ...identity, ...data })

test('captain memory needs an exact active binding and explicit consent, including on first use', t => {
  const { run, home } = fixture(t)
  for (const [args, input] of [
    [['list'], request()], [['read', topic], request()], [['path'], request()],
    [['save', topic], request(save)], [['enable'], request()], [['enable'], request({ consent: 'enable' })],
    [['enable'], request({ ...enable, autoDecisions: 'true' })], [['enable'], request({ ...enable, groupId: 'other' })],
    [['enable'], request({ ...enable, environmentId: 'other' })], [['enable'], request({ ...enable, threadId: 'other' })],
    [['enable'], request({ ...enable, product: hash(['other']) })], [['enable'], request({ ...enable, binding: '' })],
    [['enable'], request({ ...enable, extra: 'other' })], [['enable'], 'malformed-private-json'],
    [['enable'], request(enable, route({ threadId: '../outside' }))], [['enable'], request(enable, route({ groupId: '' }))],
    [['disable'], request({ consent: 'disable' })], [['enable', topic], request(enable)],
  ]) {
    const result = run(['captain', ...args], input)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.doesNotMatch(result.stderr, /malformed-private|demo-|demo:chat|[a-f0-9]{64}/)
  }
  assert.equal(run(['save', topic], request(save)).status, 1)
  assert.deepEqual(readdirSync(home), [])
})

test('captain notes are separate across checkouts, environments, groups, products and standalone mode', t => {
  const { ok, run, home, project } = fixture(t)
  ok(['save', topic], '# Standalone')
  ok(['captain', 'enable'], request(enable))
  assert.equal(ok(['captain', 'list'], request()), '')
  assert.equal(ok(['captain', 'save', topic], request(save)), 'Saved\n')
  assert.match(ok(['read', topic]), /Standalone/)
  const other = join(home, 'other')
  mkdirSync(join(other, '.git'), { recursive: true })
  for (const [identity, cwd] of [
    [route({ groupId: 'second-group' }), project], [route({ environmentId: 'second-device' }), project],
    [route({ product: hash(['second-product']) }), project], [scope, other],
  ]) {
    assert.equal(run(['captain', 'read', topic], request({}, identity), cwd).status, 1)
    ok(['captain', 'enable'], request(enable, identity), cwd)
    assert.equal(ok(['captain', 'list'], request({}, identity), cwd), '')
    assert.equal(run(['captain', 'read', topic], request({}, identity), cwd).status, 1)
    assert.ok(ok(['captain', 'read', topic], request()).endsWith(note))
  }
  const sub = join(project, 'nested')
  mkdirSync(sub)
  assert.equal(ok(['captain', 'list'], request(), sub), '- [[' + topic + ']]\n')
  assert.deepEqual(readdirSync(project).sort(), ['.git', 'nested'])
})

test('replacement requires fresh consent, retires the old captain and keeps only the same scoped notes', t => {
  const { ok, run, home, vault } = fixture(t)
  const next = route({ threadId: 'demo:chat:two' })
  ok(['captain', 'enable'], request(enable))
  ok(['captain', 'save', topic], request(save))
  assert.equal(run(['captain', 'list'], request({}, next)).status, 1)
  ok(['captain', 'enable'], request(enable, next))
  for (const [args, input] of [[['list'], {}], [['read', topic], {}], [['save', topic], save],
    [['disable'], { consent: 'disable' }]]) {
    const result = run(['captain', ...args], request(input))
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
  }
  assert.ok(ok(['captain', 'read', topic], request({}, next)).endsWith(note))
  assert.equal(run(['captain', 'disable'], request({}, next)).status, 1)
  ok(['captain', 'disable'], request({ consent: 'disable' }, next))
  assert.equal(run(['captain', 'read', topic], request({}, next)).status, 1)
  assert.equal(ok(['list']), '')
  ok(['captain', 'enable'], request(enable))
  assert.ok(ok(['captain', 'read', topic], request()).endsWith(note))
  const base = dirname(vault)
  const [dir] = readdirSync(base)
  assert.match(dir, /^[0-9a-f]{64}$/)
  assert.notEqual(join(base, dir), vault)
  const entries = readdirSync(join(base, dir), { recursive: true }).sort()
  assert.deepEqual(entries, ['.captain', 'decisions', join('decisions', 'filter-history.md')])
  const marker = readFileSync(join(base, dir, '.captain'), 'utf8')
  assert.match(marker, /^[a-f0-9]{64}\n$/)
  assert.equal(readFileSync(join(base, dir, topic + '.md'), 'utf8'), note)
  for (const id of Object.values(scope)) assert.ok(!marker.includes(id))
  assert.deepEqual(readdirSync(home), ['.lippstack'])
})

test('drafts and portfolio approval alone cannot write, auto decisions require a separate grant', t => {
  const { ok, run } = fixture(t)
  const decision = { text: note, consent: 'approved-decision' }
  ok(['captain', 'enable'], request(enable))
  for (const data of [{ text: note }, { text: note, consent: 'accepted' }, { ...save, state: 'pending' }, decision]) {
    assert.equal(run(['captain', 'save', topic], request(data)).status, 1)
  }
  assert.equal(ok(['captain', 'list'], request()), '')
  ok(['captain', 'enable'], request({ ...enable, autoDecisions: true }))
  assert.equal(run(['captain', 'save', 'principles/test'], request(decision)).status, 1)
  assert.equal(ok(['captain', 'save', topic], request(decision)), 'Saved\n')
  assert.equal(ok(['captain', 'save', topic], request(decision)), 'Unchanged\n')
  const revision = ok(['captain', 'read', topic], request()).split('\n')[0].split(' ')[1]
  assert.equal(run(['captain', 'save', topic, revision], request({ ...decision, text: 'Changed' })).status, 1)
  ok(['captain', 'enable'], request(enable))
  assert.equal(run(['captain', 'save', topic], request(decision)).status, 1)
  assert.equal(ok(['captain', 'save', topic, revision], request({ ...save, text: 'Changed' })), 'Saved\n')
  assert.equal(run(['captain', 'save', topic, revision], request(save)).status, 1)
  assert.match(ok(['captain', 'read', topic], request()), /Changed/)
})

test('captain storage rejects identifying input, linked files, exposed notes and pending writes', t => {
  const { ok, run, vault } = fixture(t)
  ok(['captain', 'enable'], request(enable))
  const base = dirname(vault)
  const dir = join(base, readdirSync(base)[0])
  for (const value of [...Object.values(scope), 'me@example.invalid', 'https://example.invalid/private', '/home/example/project',
    'C:\\Users\\Example\\project', 'password=example', 'threadId: something', 'a'.repeat(4097), 'access_token=sample',
    'clientSecret=sample', 'Authorization: Basic sample', '123-456-789-101', 'code\u202eremoved']) {
    const result = run(['captain', 'save', topic], request({ ...save, text: 'Note ' + value }))
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.ok(!result.stderr.includes(value))
  }
  assert.equal(run(['captain', 'save', 'decisions/demo-group'], request(save)).status, 1)
  assert.equal(run(['captain', 'save', 'decisions/sk-' + 'x'.repeat(20)], request(save)).status, 1)
  assert.deepEqual(readdirSync(dir), ['.captain'])
  writeFileSync(join(dir, '.captain.lock'), '')
  assert.equal(run(['captain', 'save', topic], request(save)).status, 1)
  assert.equal(run(['captain', 'disable'], request({ consent: 'disable' })).status, 1)
  unlinkSync(join(dir, '.captain.lock'))
  ok(['captain', 'save', topic], request(save))
  const file = join(dir, topic + '.md')
  writeFileSync(file, 'Unexpected me@example.invalid')
  assert.equal(run(['captain', 'read', topic], request()).stdout, '')
  assert.equal(run(['captain', 'read', topic], request()).status, 1)
  linkSync(file, join(dir, 'other.md'))
  assert.equal(ok(['captain', 'list'], request()), '')
  assert.equal(run(['captain', 'save', topic], request(save)).status, 1)
  assert.equal(readFileSync(file, 'utf8'), 'Unexpected me@example.invalid')
  if (process.platform !== 'win32') {
    assert.equal(statSync(dir).mode & 0o777, 0o700)
    assert.equal(statSync(file).mode & 0o777, 0o600)
    assert.equal(statSync(join(dir, '.captain')).mode & 0o777, 0o600)
  }
})

test('private grants and notes cannot be redirected or exposed by permissive modes', t => {
  const { ok, run, home, vault } = fixture(t)
  ok(['captain', 'enable'], request(enable))
  ok(['captain', 'save', topic], request(save))
  const dir = join(dirname(vault), readdirSync(dirname(vault))[0])
  const file = join(dir, topic + '.md')
  const grant = join(dir, '.captain')
  const assertDenied = () => {
    const result = run(['captain', 'read', topic], request())
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.equal(run(['captain', 'save', topic], request(save)).status, 1)
  }
  const other = join(home, 'unrelated')
  linkSync(grant, other)
  assertDenied()
  assert.equal(run(['captain', 'disable'], request({ consent: 'disable' })).status, 1)
  unlinkSync(other)
  if (process.platform !== 'win32') {
    for (const path of [dir, dirname(file), file, grant]) {
      const mode = statSync(path).mode & 0o777
      chmodSync(path, mode | 0o040)
      assertDenied()
      chmodSync(path, mode)
    }
  }
  assert.ok(ok(['captain', 'read', topic], request()).endsWith(note))
  renameSync(dirname(file), other)
  symlinkSync(other, dirname(file), 'junction')
  assertDenied()
  assert.equal(readFileSync(join(other, 'filter-history.md'), 'utf8'), note)
})

test('standalone code notes can still describe a binding without a routing pair', t => {
  const { ok } = fixture(t)
  const text = '{"binding":"keyboard"}\n'
  assert.equal(ok(['save', 'codebase/shortcuts'], text), 'Saved\n')
  assert.ok(ok(['read', 'codebase/shortcuts']).endsWith(text))
})
