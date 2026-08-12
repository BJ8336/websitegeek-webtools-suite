import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('hash-generator')

function bufferToHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function computeHashes(bytes) {
  const { default: SparkMD5 } = await import('spark-md5')
  const md5 = SparkMD5.ArrayBuffer.hash(bytes.buffer)
  const [sha1, sha256, sha512] = await Promise.all([
    crypto.subtle.digest('SHA-1', bytes),
    crypto.subtle.digest('SHA-256', bytes),
    crypto.subtle.digest('SHA-512', bytes),
  ])
  return {
    MD5: md5,
    'SHA-1': bufferToHex(sha1),
    'SHA-256': bufferToHex(sha256),
    'SHA-512': bufferToHex(sha512),
  }
}

function HashGenerator() {
  const [sourceType, setSourceType] = useState('text')
  const [input, setInput] = useState('')
  const [fileName, setFileName] = useState('')
  const [hashes, setHashes] = useState(null)
  const [error, setError] = useState('')
  const [copiedKey, setCopiedKey] = useState('')

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setHashes(null)
    setError('')
    try {
      const buffer = await file.arrayBuffer()
      setHashes(await computeHashes(new Uint8Array(buffer)))
    } catch (err) {
      setError(err?.message || 'Could not hash that file.')
    }
  }

  const handleHashText = async () => {
    setError('')
    try {
      setHashes(await computeHashes(new TextEncoder().encode(input)))
    } catch (err) {
      setHashes(null)
      setError(err?.message || 'Could not hash that text.')
    }
  }

  const handleCopy = async (key, value) => {
    const ok = await copyToClipboard(value)
    setCopiedKey(ok ? key : '')
    setTimeout(() => setCopiedKey(''), 1500)
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex gap-2">
        {[
          { key: 'text', label: 'Text' },
          { key: 'file', label: 'File' },
        ].map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => {
              setSourceType(option.key)
              setInput('')
              setFileName('')
              setHashes(null)
              setError('')
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              sourceType === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {sourceType === 'text' ? (
        <div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder="Paste text to hash"
            spellCheck={false}
            className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleHashText}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Generate hashes
          </button>
        </div>
      ) : (
        <div>
          <input
            type="file"
            onChange={handleFileChange}
            className="block w-full max-w-md rounded-lg border border-slate-300 p-2.5 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
          />
          {fileName && <p className="mt-2 text-xs text-slate-500">{fileName}</p>}
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {hashes && (
        <div className="mt-6 space-y-3">
          {Object.entries(hashes).map(([key, value]) => (
            <div key={key} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
              <span className="w-20 shrink-0 text-sm font-semibold text-slate-700">{key}</span>
              <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-slate-600">{value}</code>
              <button
                type="button"
                onClick={() => handleCopy(key, value)}
                className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                {copiedKey === key ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default HashGenerator
