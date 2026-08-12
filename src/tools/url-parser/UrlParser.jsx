import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('url-parser')

const FIELDS = [
  { key: 'protocol', label: 'Protocol' },
  { key: 'username', label: 'Username' },
  { key: 'password', label: 'Password' },
  { key: 'hostname', label: 'Hostname' },
  { key: 'port', label: 'Port' },
  { key: 'pathname', label: 'Pathname' },
  { key: 'search', label: 'Query string' },
  { key: 'hash', label: 'Fragment' },
  { key: 'origin', label: 'Origin' },
]

function UrlParser() {
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleParse = () => {
    setCopied(false)
    try {
      const url = new URL(input.trim())
      const params = Array.from(url.searchParams.entries()).map(([key, value]) => ({ key, value }))
      setParsed({
        protocol: url.protocol,
        username: url.username,
        password: url.password,
        hostname: url.hostname,
        port: url.port,
        pathname: url.pathname,
        search: url.search,
        hash: url.hash,
        origin: url.origin,
        params,
      })
      setError('')
    } catch {
      setParsed(null)
      setError('Not a valid URL — make sure it includes a protocol, e.g. https://example.com')
    }
  }

  const handleCopyJson = async () => {
    if (!parsed) return
    setCopied(await copyToClipboard(JSON.stringify(parsed, null, 2)))
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="https://example.com/path?foo=bar&baz=qux#section"
          className="flex-1 rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleParse}
          disabled={!input.trim()}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Parse URL
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {parsed && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100">
                {FIELDS.map(({ key, label }) => (
                  <tr key={key}>
                    <td className="whitespace-nowrap bg-slate-50 px-3 py-2 font-medium text-slate-600">{label}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-800">{parsed[key] || <span className="text-slate-400">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Query parameters</p>
            {parsed.params.length === 0 ? (
              <p className="text-sm text-slate-500">No query parameters.</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Key</th>
                      <th className="px-3 py-2">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsed.params.map((p, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 font-mono text-xs text-slate-700">{p.key}</td>
                        <td className="px-3 py-2 font-mono text-xs text-slate-800">{p.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button
              type="button"
              onClick={handleCopyJson}
              className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy as JSON'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default UrlParser
