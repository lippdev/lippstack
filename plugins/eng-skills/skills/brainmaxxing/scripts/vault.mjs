// A local Markdown vault per checkout. No hooks, dependencies or cached index.
import { createHash } from 'node:crypto'
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync,
  realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'

const sections = ['codebase', 'decisions', 'plans', 'principles']
const digest = text => createHash('sha256').update(text).digest('hex')
const stat = path => lstatSync(path, { throwIfNoEntry: false })

function gitRoot(dir) {
  while (true) {
    if (existsSync(join(dir, '.git'))) return dir
    if (dir === dirname(dir)) return
    dir = dirname(dir)
  }
}

function directory(path, create) {
  if (create) {
    try { mkdirSync(path, { mode: 0o700 }) }
    catch (error) { if (error.code !== 'EEXIST') throw error }
  }
  const info = stat(path)
  if (!info) return false
  if (!info.isDirectory()) throw Error('Expected a directory without links.')
  if (existsSync(join(path, '.git'))) throw Error('Keep the vault outside version control.')
  if (process.getuid && (info.uid !== process.getuid() || (info.mode & 0o022))) {
    throw Error('Expected a private directory owned by the current user.')
  }
  return true
}

function projectVault(create) {
  const cwd = realpathSync.native('.')
  const checkout = gitRoot(cwd)
  const root = checkout ?? cwd
  // A new clone can reuse a path. Identify the .git directory or worktree file too.
  const marker = lstatSync(checkout ? join(checkout, '.git') : cwd, { bigint: true })
  const key = digest([root, marker.ino, marker.birthtimeNs].join('\0'))
  const home = realpathSync.native(homedir())
  const base = join(home, '.lippstack')
  const parent = join(base, 'brainmaxxing')
  const vault = join(parent, key)
  const fromProject = relative(root, vault)
  if (gitRoot(home) || (!isAbsolute(fromProject) && !fromProject.startsWith('..' + sep))) {
    throw Error('Keep the vault outside the project and version control.')
  }
  for (const dir of [base, parent, vault]) directory(dir, create)
  return vault
}

function validSlug(slug) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(slug)
}

function checkText(text) {
  if (!text.trim() || text.includes('\0')) throw Error('Expected nonempty Markdown.')
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sk-|AKIA)[a-zA-Z0-9_-]{16,}|\bBearer\s+\S+|\b(?:password|api[_-]?key|token)["']?\s*[:=]\s*\S+/i.test(text)) {
    throw Error('Possible credential. Remove sensitive data from the note.')
  }
}

function read(path) {
  const info = stat(path)
  if (!info) return
  if (!info.isFile() || info.nlink !== 1) throw Error('Refusing a linked or non-regular note.')
  const text = readFileSync(path, 'utf8')
  checkText(text)
  return text
}

// An exclusive sibling file serializes writers and keeps partial notes out of the index.
function save(path, text, expected) {
  const pending = path + '.writing'
  const fd = openSync(pending, 'wx', 0o600)
  let published = false
  try {
    try { writeFileSync(fd, text) } finally { closeSync(fd) }
    const current = read(path)
    if (current === text) return 'Unchanged'
    if ((current === undefined ? undefined : digest(current)) !== expected) {
      throw Error('Note changed. Read it again before updating.')
    }
    renameSync(pending, path)
    published = true
    return 'Saved'
  } finally {
    if (!published) unlinkSync(pending)
  }
}

function main([action, topic, revision, ...extra]) {
  const [section, slug, ...tail] = (topic ?? '').split('/')
  const lookup = action === 'list' || action === 'path'
  if (extra.length || (action !== 'save' && revision !== undefined) ||
      (lookup ? topic !== undefined : !['read', 'save'].includes(action) ||
        !sections.includes(section) || !slug || !validSlug(slug) || tail.length)) {
    throw Error('Usage: vault.mjs list | path | read section/slug | save section/slug [revision]')
  }

  const writing = action === 'save'
  let text
  if (writing) {
    text = readFileSync(0, 'utf8').trim() + '\n'
    checkText(text)
  }

  const vault = projectVault(writing)
  if (action === 'path') return console.log(vault)
  if (action === 'list') {
    for (const name of sections) {
      const dir = join(vault, name)
      if (!directory(dir, false)) continue
      for (const file of readdirSync(dir).sort()) {
        const id = file.slice(0, -3)
        if (file.endsWith('.md') && validSlug(id)) {
          const info = stat(join(dir, file))
          if (info?.isFile() && info.nlink === 1) console.log(`- [[${name}/${id}]]`)
        }
      }
    }
    return
  }
  const dir = join(vault, section)
  directory(dir, writing)
  const path = join(dir, slug + '.md')
  if (writing) return console.log(save(path, text, revision))
  const current = read(path)
  if (current === undefined) throw Error('Note not found.')
  console.log('Revision ' + digest(current))
  process.stdout.write(current)
}

try { main(process.argv.slice(2)) }
catch (error) {
  // Native errors include absolute paths. Keep them out of the conversation.
  console.error(error.code === 'EEXIST' ? 'Pending write. Inspect the .writing file before retrying.'
    : error.code ? 'Vault unavailable (' + error.code + ').' : error.message)
  process.exitCode = 1
}
