import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { decodeJwt, isHmacAlgorithm, verifyHmacSignature } from '../../lib/jwt'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('jwt-decoder')

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'

function JwtDecoder() {
  const [input, setInput] = useState('')
  const [decoded, setDecoded] = useState(null)
  const [error, setError] = useState('')
  const [secret, setSecret] = useState('')
  const [verifyResult, setVerifyResult] = useState(null)
  const [verifying, setVerifying] = useState(false)

  const handleDecode = () => {
    setVerifyResult(null)
    try {
      setDecoded(decodeJwt(input))
      setError('')
    } catch (err) {
      setDecoded(null)
      setError(err?.message || 'Could not decode that token.')
    }
  }

  const handleVerify = async () => {
    if (!decoded) return
    setVerifying(true)
    setVerifyResult(null)
    try {
      const valid = await verifyHmacSignature(decoded.header.alg, decoded.signingInput, decoded.signature, secret)
      setVerifyResult(valid ? 'valid' : 'invalid')
    } catch (err) {
      setVerifyResult(err?.message || 'Could not verify that signature.')
    }
    setVerifying(false)
  }

  const alg = decoded?.header?.alg
  const canVerify = alg && isHmacAlgorithm(alg)

  return (
    <div>
      <ToolHeader tool={tool} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">JWT</span>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={5}
          placeholder="Paste a JSON Web Token here"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleDecode}
          disabled={!input.trim()}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Decode
        </button>
        <button
          type="button"
          onClick={() => setInput(SAMPLE_JWT)}
          className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Load sample JWT
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {decoded && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Header</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(JSON.stringify(decoded.header, null, 2))}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Copy
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Payload</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(JSON.stringify(decoded.payload, null, 2))}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Copy
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Verify signature</p>
            {!canVerify && (
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                {alg
                  ? `${alg} signatures can't be verified here — that requires the issuer's public key, not a shared secret. Only HS256/HS384/HS512 (HMAC) can be checked client-side.`
                  : "This token has no alg header — can't verify."}
              </p>
            )}
            {canVerify && (
              <div>
                <input
                  type="text"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Shared secret"
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={!secret || verifying}
                  className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {verifying ? 'Verifying…' : 'Verify'}
                </button>
                {verifyResult === 'valid' && (
                  <p className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-800">
                    ✓ Signature is valid
                  </p>
                )}
                {verifyResult === 'invalid' && (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
                    ✗ Signature does not match
                  </p>
                )}
                {verifyResult && verifyResult !== 'valid' && verifyResult !== 'invalid' && (
                  <p className="mt-3 text-sm text-red-600">{verifyResult}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default JwtDecoder
