export const WELL_KNOWN_NAMESPACES = {
  DNS: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
  URL: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
  OID: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
  X500: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isValidUuid(value) {
  return UUID_RE.test(value)
}

export function uuidV4() {
  return crypto.randomUUID()
}

function uuidToBytes(uuid) {
  const hex = uuid.replace(/-/g, '')
  const bytes = new Uint8Array(16)
  for (let i = 0; i < 16; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16)
  return bytes
}

function bytesToUuid(bytes) {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

// RFC 4122 v5: SHA-1(namespace bytes + name bytes), with the version/variant
// bits stamped into the first 16 bytes of the digest.
export async function uuidV5(namespace, name) {
  if (!isValidUuid(namespace)) throw new Error('Namespace must be a valid UUID')
  const namespaceBytes = uuidToBytes(namespace)
  const nameBytes = new TextEncoder().encode(name)
  const combined = new Uint8Array(namespaceBytes.length + nameBytes.length)
  combined.set(namespaceBytes)
  combined.set(nameBytes, namespaceBytes.length)

  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', combined)).slice(0, 16)
  digest[6] = (digest[6] & 0x0f) | 0x50
  digest[8] = (digest[8] & 0x3f) | 0x80
  return bytesToUuid(digest)
}
