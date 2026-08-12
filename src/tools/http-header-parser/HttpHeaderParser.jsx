import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { parseHeaderBlock } from '../../lib/httpHeaders'

const tool = getToolBySlug('http-header-parser')

const SAMPLE = `HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 1284
Cache-Control: no-store
Set-Cookie: session=abc123; HttpOnly; Secure
Access-Control-Allow-Origin: https://example.com
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Frame-Options: DENY
Server: nginx`

function HttpHeaderParser() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)

  const handleParse = () => {
    setResult(parseHeaderBlock(input))
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Raw headers</span>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={10}
          placeholder="Paste a raw HTTP header block here (one header per line)"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleParse}
          disabled={!input.trim()}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Parse headers
        </button>
        <button
          type="button"
          onClick={() => setInput(SAMPLE)}
          className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Load sample
        </button>
      </div>

      {result && (
        <div className="mt-6">
          {result.startLine && (
            <p className="mb-3 rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-700">{result.startLine}</p>
          )}

          {result.headers.length === 0 ? (
            <p className="text-sm text-slate-500">
              No headers found — make sure each line looks like <code>Header-Name: value</code>.
            </p>
          ) : (
            <div className="space-y-3">
              {result.headers.map((header, i) => (
                <div key={i} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-sm font-semibold text-indigo-700">{header.name}</span>
                    <span className="break-all font-mono text-sm text-slate-700">{header.value}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">
                    {header.explanation || <span className="text-slate-400">No explanation available for this header.</span>}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HttpHeaderParser
