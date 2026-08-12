import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard, formatBytes } from '../../utils/downloadFile'

const tool = getToolBySlug('json-minifier')

function JsonMinifier() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleMinify = () => {
    setCopied(false)
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err.message)
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  const savings =
    output && input.trim() ? Math.round((1 - output.length / input.trim().length) * 100) : null

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="JSON input" value={input} onChange={setInput} placeholder='{"example": "paste your JSON here"}' rows={16} />

          <button
            type="button"
            onClick={handleMinify}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Minify JSON
          </button>

          {error && <p className="mt-3 text-sm text-red-600">Invalid JSON: {error}</p>}
        </div>

        <div>
          <CodeArea label="Minified output" value={output} readOnly rows={16} placeholder="Minified JSON will appear here" />
          {output && (
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                {copied ? 'Copied!' : 'Copy to clipboard'}
              </button>
              {savings !== null && (
                <span className="text-xs text-slate-500">
                  {formatBytes(input.trim().length)} → {formatBytes(output.length)}
                  {savings > 0 ? ` (${savings}% smaller)` : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default JsonMinifier
