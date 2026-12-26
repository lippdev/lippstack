// Check real installs in isolated homes. Run from the repository root.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

const [mode, target] = process.argv.slice(2)
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const { name, plugins } = readJson('.claude-plugin/marketplace.json')
const packs = plugins.filter(p => typeof p.source === 'string' && existsSync(join(p.source, 'skills')))
const setup = readFileSync('setup.sh', 'utf8')
const pm = setup.match(/^PM_SKILLS="([^"]+)"/m)[1].trim().split(/\s+/)
const official = setup.match(/^OFFICIAL_PLUGINS="([^"]+)"/m)[1].trim().split(/\s+/)

function checkSkills(pack, destination) {
  const source = join(pack.source, 'skills')
  for (const file of readdirSync(source, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const relativePath = join(file.parentPath, file.name)
    const copy = join(destination, relative(source, relativePath))
    assert.ok(existsSync(copy), `Missing installed file: ${copy}`)
    assert.ok(readFileSync(relativePath).equals(readFileSync(copy)), `Installed content differs: ${copy}`)
  }
  console.log(`${pack.name} skills and supporting files match the checkout`)
}

if (mode === 'portable' || mode === 'global') {
  for (const pack of packs) checkSkills(pack, target)
  if (mode === 'global') {
    for (const skill of [...pm, 'humanizer']) {
      assert.ok(existsSync(join(target, skill, 'SKILL.md')), `Missing global skill: ${skill}`)
    }
  }
} else if (mode === 'claude') {
  const enabled = new Map(readJson(target).filter(p => p.enabled).map(p => [p.id, p]))
  const required = plugins.filter(p => p.name !== 'video-editor-skills')
  const ids = [
    ...required.map(p => `${p.name}@${name}`),
    ...pm.map(s => `${s}@pm-skills`),
    ...official.map(s => `${s}@claude-plugins-official`)
  ]
  for (const id of ids) assert.ok(enabled.has(id), `Missing or disabled Claude plugin: ${id}`)
  for (const pack of packs) {
    const plugin = enabled.get(`${pack.name}@${name}`)
    assert.equal(plugin.version, pack.version, `Wrong Claude version for ${pack.name}`)
    checkSkills(pack, join(plugin.installPath, 'skills'))
  }
} else if (mode === 'codex') {
  const { installed } = readJson(target)
  assert.deepEqual(installed.map(p => p.name).sort(), packs.map(p => p.name).sort())
  for (const pack of packs) {
    const plugin = installed.find(p => p.name === pack.name)
    assert.ok(plugin.enabled, `Disabled Codex plugin: ${pack.name}`)
    assert.equal(plugin.version, pack.version, `Wrong Codex version for ${pack.name}`)
    checkSkills(pack, join(process.env.CODEX_HOME, 'plugins', 'cache', name, pack.name, pack.version, 'skills'))
  }
} else {
  throw new Error('Expected portable/global and a skills directory, or claude/codex and a plugin list JSON file')
}
console.log(`Verified ${mode} installation`)
