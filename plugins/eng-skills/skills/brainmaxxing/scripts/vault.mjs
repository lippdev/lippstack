// A local Markdown vault per checkout. No hooks, dependencies or cached index.
import { createHash } from 'node:crypto'
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync,
  realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'

import { captainRequest } from './captain.mjs'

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

function directory(path, create, privateOnly = false) {
  if (create) {
    try { mkdirSync(path, { mode: 0o700 }) }
    catch (error) { if (error.code !== 'EEXIST') throw error }
  }
  const info = stat(path)
  if (!info) return false
  if (!info.isDirectory()) throw Error('Expected a directory without links.')
  if (existsSync(join(path, '.git'))) throw Error('Keep the vault outside version control.')
  if (process.getuid && (info.uid !== process.getuid() || (info.mode & (privateOnly ? 0o077 : 0o022)))) {
    throw Error('Expected a private directory owned by the current user.')
  }
  return true
}

function projectVault(create, captain) {
  const cwd = realpathSync.native('.')
  const checkout = gitRoot(cwd)
  const root = checkout ?? cwd
  // A new clone can reuse a path. Identify the .git directory or worktree file too.
  const marker = lstatSync(checkout ? join(checkout, '.git') : cwd, { bigint: true })
  const key = digest([root, marker.ino, marker.birthtimeNs].join('\0'))
  const home = realpathSync.native(homedir())
  const base = join(home, '.lippstack')
  const parent = join(base, 'brainmaxxing')
  const vault = join(parent, captain ? captain.vaultKey(key) : key)
  const fromProject = relative(root, vault)
  if (gitRoot(home) || (!isAbsolute(fromProject) && !fromProject.startsWith('..' + sep))) {
    throw Error('Keep the vault outside the project and version control.')
  }
  for (const dir of [base, parent, vault]) directory(dir, create, Boolean(captain) && dir === vault)
  return vault
}

function validSlug(slug) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(slug)
}

function checkText(text) {
  if (!text.trim() || text.includes('\0')) throw Error('Expected nonempty Markdown.')
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sk-|AKIA)[a-zA-Z0-9_-]{16,}|\b(?:Bearer|Authorization:\s*Basic)\s+\S+|\b(?:password|api[_-]?key|(?:client[_-]?)?secret|(?:access[_-]?)?token)["']?\s*[:=]\s*\S+/i.test(text)) {
    throw Error('Possible credential. Remove sensitive data from the note.')
  }
}

function regular(info, privateOnly) {
  return info?.isFile() && info.nlink === 1 &&
    (!privateOnly || !process.getuid || (info.uid === process.getuid() && !(info.mode & 0o077)))
}

function read(path, captain, privateOnly = !!captain) {
  const info = stat(path)
  if (!info) return
  if (!regular(info, privateOnly)) throw Error('Refusing a linked, shared or non-regular note.')
  const text = readFileSync(path, 'utf8')
  checkText(text)
  captain?.check(text)
  return text
}

// An exclusive sibling file serializes writers and keeps partial notes out of the index.
function save(path, text, expected, captain) {
  const pending = path + '.writing'
  const fd = openSync(pending, 'wx', 0o600)
  let published = false
  try {
    try { writeFileSync(fd, text) } finally { closeSync(fd) }
    const current = read(path, captain)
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

// Switching captains, revoking access and saving a note are mutually exclusive.
// Read-only calls never create locks, directories or grants.
function withCaptain(vault, captain, action, run) {
  const marker = join(vault, '.captain')
  const lock = marker + '.lock'
  const mutating = ['enable', 'disable', 'save'].includes(action)
  if (action !== 'enable' && !stat(marker)) throw Error('Captain memory is off.')
  const fd = mutating ? openSync(lock, 'wx', 0o600) : undefined
  try {
    const current = read(marker, undefined, true)
    if (action === 'enable') {
      save(marker, captain.grant(captain.autoDecisions), current && digest(current))
      return 'Captain memory enabled.\n'
    }
    if (current !== captain.grant(true) && current !== captain.grant(false)) {
      throw Error('This captain is inactive.')
    }
    if (action === 'disable') {
      unlinkSync(marker)
      return 'Captain memory disabled. Notes retained.\n'
    }
    if (captain.consent === 'approved-decision' && current !== captain.grant(true)) {
      throw Error('This captain needs a separate request to save.')
    }
    const result = run()
    if (!mutating && read(marker, undefined, true) !== current) throw Error('Captain changed. Verify access again.')
    return result
  } finally {
    if (fd !== undefined) {
      closeSync(fd)
      unlinkSync(lock)
    }
  }
}

function main(args) {
  const scoped = args[0] === 'captain'
  const [action, topic, revision, ...extra] = scoped ? args.slice(1) : args
  const [section, slug, ...tail] = (topic ?? '').split('/')
  const simple = (scoped ? ['list', 'enable', 'disable'] : ['list', 'path']).includes(action)
  if (extra.length || (revision !== undefined && (action !== 'save' || !/^[0-9a-f]{64}$/.test(revision))) ||
      (simple ? topic !== undefined : !['read', 'save'].includes(action) ||
        !sections.includes(section) || !slug || !validSlug(slug) || tail.length)) {
    throw Error('Expected list, read section/slug or save section/slug [revision]. Use captain enable or disable for a linked chat.')
  }

  const captain = scoped ? captainRequest(readFileSync(0, 'utf8'), action, section) : undefined
  if (slug && captain) {
    if (slug.length > 64) throw Error('Use a short, redacted topic name.')
    checkText(slug)
    captain.check(slug)
  }
  if (revision && captain?.consent === 'approved-decision') {
    throw Error('Replacing a note requires explicit approval of the full revision.')
  }
  const writing = action === 'save'
  let text
  if (writing) {
    text = (captain?.text ?? readFileSync(0, 'utf8')).trim() + '\n'
    checkText(text)
    if (!scoped && /"binding"\s*:\s*"[a-f0-9]{64}"/.test(text) && /"product"\s*:/.test(text)) {
      throw Error('Use the captain command for a scoped request.')
    }
    captain?.check(text)
  }

  const vault = projectVault(scoped ? action === 'enable' : writing, captain)
  function run() {
    if (action === 'path') return vault + '\n'
    if (action === 'list') {
      let output = ''
      for (const name of sections) {
        const dir = join(vault, name)
        if (!directory(dir, false, scoped)) continue
        for (const file of readdirSync(dir).sort()) {
          const id = file.slice(0, -3)
          if (file.endsWith('.md') && validSlug(id) && regular(stat(join(dir, file)), scoped)) {
            if (captain) {
              checkText(id)
              captain.check(id)
            }
            output += '- [[' + name + '/' + id + ']]\n'
          }
        }
      }
      return output
    }
    const dir = join(vault, section)
    directory(dir, writing, scoped)
    const path = join(dir, slug + '.md')
    if (writing) return save(path, text, revision, captain) + '\n'
    const current = read(path, captain)
    if (current === undefined) throw Error('Note not found.')
    return 'Revision ' + digest(current) + '\n' + current
  }
  return captain ? withCaptain(vault, captain, action, run) : run()
}

try { process.stdout.write(main(process.argv.slice(2))) }
catch (error) {
  // Native errors include absolute paths. Keep them out of the conversation.
  console.error(error.code === 'EEXIST' ? 'Pending write. Check for an interrupted write before retrying.'
    : error.code ? 'Vault unavailable (' + error.code + ').' : error.message)
  process.exitCode = 1
}
