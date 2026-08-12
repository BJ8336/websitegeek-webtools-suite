const textEncoder = new TextEncoder()
const textDecoder = new TextDecoder('utf-8', { fatal: false })

// btoa/atob only speak Latin-1 strings, so raw bytes have to be walked into a
// binary string first — chunked to avoid blowing the call stack on large
// inputs via String.fromCharCode(...hugeArray).
export function bytesToBase64(bytes) {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

export function base64ToBytes(base64) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function encodeTextToBase64(text) {
  return bytesToBase64(textEncoder.encode(text))
}

// Best-effort: if the decoded bytes aren't valid UTF-8 (e.g. this was really
// an image or other binary file), replacement characters appear rather than
// throwing — callers that need the raw bytes should use base64ToBytes directly.
export function decodeBase64ToText(base64) {
  return textDecoder.decode(base64ToBytes(base64))
}
