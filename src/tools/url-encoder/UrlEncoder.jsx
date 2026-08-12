import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('url-encoder')

function UrlEncoder() {
  const [mode, setMode] = useState('encode')
  const [scope, setScope] = useState('component')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleRun = () => {
    setCopied(false)
    try {
      if (mode === 'encode') {
        setOutput(scope === 'component' ? encodeURIComponent(input) : encodeURI(input))
      } else {
        setOutput(scope === 'component' ? decodeURIComponent(input) : decodeURI(input))
      }
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not process that input.')
    }
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          {['encode', 'decode'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key)
                setOutput('')
                setError('')
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                mode === key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="component">Component (encodeURIComponent) — encodes &, =, ?, /, : too</option>
            <option value="full">Full URI (encodeURI) — leaves URL structure characters alone</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea
            label={mode === 'encode' ? 'Text or URL to encode' : 'Encoded text to decode'}
            value={input}
            onChange={setInput}
            rows={10}
          />
          <button
            type="button"
            onClick={handleRun}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {mode === 'encode' ? 'Encode' : 'Decode'}
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Output" value={output} readOnly rows={10} placeholder="Output will appear here" />
          {output && (
            <button
              type="button"
              onClick={async () => setCopied(await copyToClipboard(output))}
              className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy to clipboard'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default UrlEncoder
