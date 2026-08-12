import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('html-formatter')

function HtmlFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleFormat = async () => {
    setCopied(false)
    try {
      const { html } = await import('js-beautify')
      setOutput(html(input, { indent_size: 2 }))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not format that HTML.')
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="Minified or messy HTML" value={input} onChange={setInput} rows={16} placeholder="Paste your HTML here" />
          <button
            type="button"
            onClick={handleFormat}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Format HTML
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Formatted output" value={output} readOnly rows={16} placeholder="Formatted HTML will appear here" />
          {output && (
            <button
              type="button"
              onClick={handleCopy}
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

export default HtmlFormatter
