// The frontend supplies two pseudonyms. The agent must independently verify
// the current T3 identity before every operation. Hashes are routing checks,
// not authentication against other processes running as the same OS user.
import { createHash } from 'node:crypto'

const hash = parts => createHash('sha256').update(JSON.stringify(parts)).digest('hex')
const id = value => typeof value === 'string' && /^[\w-]{1,128}$/.test(value)
const hex = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)

export function captainRequest(input, action, section) {
  let data
  try { data = JSON.parse(input) } catch { throw Error('Expected a captain request on standard input.') }
  const { product, binding, environmentId, groupId, threadId, consent, autoDecisions, text } = data ?? {}
  if (!hex(product) || !hex(binding) || !id(environmentId) || !id(groupId) ||
      typeof threadId !== 'string' || !/^[\w.:~-]{1,398}$/.test(threadId) || ['.', '..'].includes(threadId) ||
      binding !== hash(['lipp-captain-v1', product, environmentId, groupId, threadId])) {
    throw Error('Captain identity mismatch. Verify the current chat and group.')
  }
  const keys = ['product', 'binding', 'environmentId', 'groupId', 'threadId']
  if (action === 'enable') keys.push('consent', 'autoDecisions')
  if (action === 'disable') keys.push('consent')
  if (action === 'save') keys.push('consent', 'text')
  if (Object.keys(data).some(key => !keys.includes(key)) ||
      (action === 'enable' && (consent !== 'enable' || typeof autoDecisions !== 'boolean')) ||
      (action === 'disable' && consent !== 'disable') ||
      (action === 'save' && (typeof text !== 'string' ||
        !(consent === 'save' || (section === 'decisions' && consent === 'approved-decision'))))) {
    throw Error('Expected explicit consent for this captain operation only.')
  }

  return {
    // The vault survives a new captain. The grant is specific to one chat.
    vaultKey: checkout => hash(['lipp-vault-v1', checkout, environmentId, groupId, product]),
    grant: auto => hash(['lipp-grant-v1', binding, auto]) + '\n',
    autoDecisions, consent, text,
    check(value) {
      const lower = value.normalize('NFKC').toLowerCase()
      const identifiers = [environmentId, groupId, threadId, binding, product]
      const words = lower.split(/[^a-z0-9]+/u)
      const containsId = id => id.length < 5 ? words.includes(id.toLowerCase()) : lower.includes(id.toLowerCase())
      if (value.length > 4096 || identifiers.some(containsId) ||
          /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]|[^\s@]+@[^\s@]+|[a-z][\w+.-]*:\/\/|(?:^|[\s"'(=])(?:~?\/|[a-z]:[\\/]|\\\\)|\b(?:thread|group|environment|account)[_-]?id\b|\b\d{1,10}(?:-\d{1,10}){3}\b|[\da-f]{32,}|\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b/iu.test(lower)) {
        throw Error('Remove identifiers, addresses and paths. Keep the lesson short and redacted.')
      }
    },
  }
}
