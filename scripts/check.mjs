#!/usr/bin/env node
// Repo consistency checks, no dependencies: node scripts/check.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const warnings = []
const rel = p => relative(root, p).split(sep).join('/')
const read = p => readFileSync(join(root, p), 'utf8')

// Copied from upstream by scripts/sync-vendor.sh: report, don't fail.
const VENDORED = 'plugins/design-skills/'

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}
const files = walk(root)

// 1. Every JSON file parses.
for (const f of files.filter(f => f.endsWith('.json'))) {
  try {
    JSON.parse(readFileSync(f, 'utf8'))
  } catch (e) {
    errors.push(`${rel(f)}: invalid JSON (${e.message})`)
  }
}

// 2. Local marketplace plugins exist and their versions match plugin.json.
const marketplace = JSON.parse(read('.claude-plugin/marketplace.json'))
const local = marketplace.plugins.filter(p => typeof p.source === 'string')
for (const p of local) {
  const manifest = join(p.source, '.claude-plugin/plugin.json')
  if (!existsSync(join(root, manifest))) {
    errors.push(`marketplace.json: ${p.name} points at ${p.source}, which has no ${manifest}`)
    continue
  }
  const own = JSON.parse(read(manifest))
  if (own.name !== p.name) errors.push(`${manifest}: name "${own.name}" but marketplace.json lists "${p.name}"`)
  if (own.version !== p.version) errors.push(`${p.name}: version ${p.version} in marketplace.json but ${own.version} in ${manifest}; bump both`)
}

const codexMarketplace = JSON.parse(read('.agents/plugins/marketplace.json'))
const skillPacks = local.filter(p => existsSync(join(root, p.source, 'skills')))
const codexNames = codexMarketplace.plugins.map(p => p.name)
if (codexMarketplace.name !== marketplace.name ||
    codexNames.length !== skillPacks.length ||
    skillPacks.some(p => !codexNames.includes(p.name))) {
  errors.push('Codex marketplace must list each local skill pack once')
}
for (const p of codexMarketplace.plugins) {
  const pack = skillPacks.find(pack => pack.name === p.name)
  if (!pack || p.source?.source !== 'local' || p.source.path !== pack.source ||
      existsSync(join(root, p.source.path, 'hooks'))) {
    errors.push(`Codex marketplace: ${p.name} must point to a shared skill pack without hooks`)
  }
}

// 3. SKILL.md frontmatter follows the Agent Skills spec, so every agent loads it.
function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!m) return undefined
  const fields = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([\w-]+):\s*(.*)$/.exec(line)
    if (kv) fields[kv[1]] = kv[2].replace(/^(["'])(.*)\1$/, '$2')
  }
  return fields
}
const skills = files.filter(f => f.endsWith('/SKILL.md') || f.endsWith('\\SKILL.md'))
for (const f of skills) {
  const where = rel(f)
  const folder = dirname(f).split(/[\\/]/).pop()
  const fm = frontmatter(readFileSync(f, 'utf8'))
  if (!fm) {
    errors.push(`${where}: no frontmatter`)
    continue
  }
  if (fm.name !== folder) errors.push(`${where}: name "${fm.name}" must match its folder "${folder}"`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name ?? '') || fm.name.length > 64)
    errors.push(`${where}: name must be lowercase letters, digits and hyphens, at most 64 characters`)
  if (!fm.description) errors.push(`${where}: description is missing`)
  else if (fm.description.length > 1024) errors.push(`${where}: description is ${fm.description.length} characters, the limit is 1024`)
  // Claude and Codex use different settings. Other agents need the restriction in words.
  if (fm['disable-model-invocation'] === 'true') {
    if (!/explicitly|only (runs?|when)/i.test(fm.description ?? '')) {
      errors.push(`${where}: say in the description that it runs only when explicitly asked`)
    }
    const openaiYaml = join(dirname(f), 'agents/openai.yaml')
    if (!existsSync(openaiYaml) || !/^policy:\s*\r?\n[ \t]+allow_implicit_invocation:[ \t]*false\s*$/m.test(readFileSync(openaiYaml, 'utf8'))) {
      errors.push(`${rel(openaiYaml)}: allow_implicit_invocation must be false when SKILL.md sets disable-model-invocation: true`)
    }
  }
}

// 4. Every local plugin is installed by both setup scripts and the README's manual steps.
// Mods (plugins with hooks) are Claude Code only and every one of them has tests.
for (const p of local) {
  const dir = p.source.replace(/^\.\//, '')
  if (!existsSync(join(root, dir, 'hooks'))) continue
  const tests = files.filter(f => rel(f).startsWith(dir + '/tests/') && /\.test\.tsx?$/.test(f))
  if (!tests.length) errors.push(`${p.name}: a mod with no tests; add plugins/${p.name}/tests/*.test.ts (claude plugin test)`)
}

// Check each installer list separately. A Codex entry cannot satisfy the Claude check.
const shList = key => read('setup.sh').match(new RegExp(`^${key}="([^"]+)"`, 'm'))?.[1].trim().split(/\s+/) ?? []
const psList = key => {
  const block = read('setup.ps1').split(`$${key} = @(`)[1]?.split(')')[0] ?? ''
  return [...block.matchAll(/"([^"]+)"/g)].map(m => m[1])
}
function checkList(label, found, required) {
  if ([...found].sort().join(' ') !== [...required].sort().join(' ')) {
    errors.push(`${label}: expected ${required.join(', ')}, got ${found.join(', ')}`)
  }
}
const names = local.map(p => p.name)
const pluginId = name => `${name}@${marketplace.name}`
checkList('setup.sh LIPPSTACK_PLUGINS', shList('LIPPSTACK_PLUGINS'), names)
checkList('setup.ps1 lippPlugins', psList('lippPlugins'), names.map(pluginId))
checkList('setup.sh CODEX_PLUGINS', shList('CODEX_PLUGINS'), codexNames)
checkList('setup.ps1 codexPlugins', psList('codexPlugins'), codexNames.map(pluginId))
checkList('setup.ps1 pmSkills', psList('pmSkills'), shList('PM_SKILLS'))
checkList('setup.ps1 officialPlugins', psList('officialPlugins'), shList('OFFICIAL_PLUGINS'))
const byHand = /### Or by hand[\s\S]*?```bash\r?\n([\s\S]*?)```/.exec(read('README.md'))?.[1] ?? ''
if (!byHand) errors.push('README.md: no "### Or by hand" bash block found')
for (const { name } of local) {
  if (!byHand.includes(`claude plugin install ${name}@lippstack`)) errors.push(`README.md "Or by hand" does not install ${name}`)
}

// 5. Relative links in Markdown point at files that exist.
for (const f of files.filter(f => f.endsWith('.md'))) {
  const text = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^([a-z]+:|#|\/)/i.test(target)) continue
    const path = decodeURIComponent(target.split('#')[0])
    if (path && !existsSync(join(dirname(f), path))) {
      const msg = `${rel(f)}: link to ${target} is broken`
      ;(rel(f).startsWith(VENDORED) ? warnings : errors).push(msg)
    }
  }
}

for (const w of warnings) console.log(`warning: ${w}`)
for (const e of errors) console.log(`error: ${e}`)
console.log(`${skills.length} skills, ${local.length} local plugins: ${errors.length} errors, ${warnings.length} warnings`)
process.exit(errors.length ? 1 : 0)
