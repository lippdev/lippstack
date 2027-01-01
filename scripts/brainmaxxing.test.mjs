// Run the real CLI in disposable projects and homes, never against an agent's notes.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync,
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
