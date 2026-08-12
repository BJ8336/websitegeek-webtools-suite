import { decodeBase64ToText } from './base64'

function base64UrlToBase64(str) {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  const padLength = (4 - (base64.length % 4)) % 4
  return base64 + '='.repeat(padLength)
}

function base64UrlDecodeToText(str) {
  return decodeBase64ToText(base64UrlToBase64(str))
}

function arrayBufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeJwt(token) {
  const parts = token.trim().split('.')
  if (parts.length < 2) {
    throw new Error('Not a valid JWT — expected a header and payload separated by "."')
  }
  const header = JSON.parse(base64UrlDecodeToText(parts[0]))
  const payload = JSON.parse(base64UrlDecodeToText(parts[1]))
  return {
    header,
    payload,
    signature: parts[2] || '',
    signingInput: `${parts[0]}.${parts[1]}`,
  }
}

const HMAC_ALGORITHMS = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' }

export function isHmacAlgorithm(alg) {
  return Object.prototype.hasOwnProperty.call(HMAC_ALGORITHMS, alg)
}

export async function verifyHmacSignature(alg, signingInput, signatureB64Url, secret) {
  const hash = HMAC_ALGORITHMS[alg]
  if (!hash) throw new Error(`${alg} is not an HMAC algorithm this tool can verify`)
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash }, false, ['sign'])
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput))
  return arrayBufferToBase64Url(signatureBuffer) === signatureB64Url
}
