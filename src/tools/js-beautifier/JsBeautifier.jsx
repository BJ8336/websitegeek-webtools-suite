import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('js-beautifier')

function JsBeautifier() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleBeautify = async () => {
    setCopied(false)
    try {
      const { js } = await import('js-beautify')
      setOutput(js(input, { indent_size: 2 }))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not beautify that JavaScript.')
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
          <CodeArea label="Minified or messy JavaScript" value={input} onChange={setInput} rows={16} placeholder="Paste your JS here" />
          <button
            type="button"
            onClick={handleBeautify}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Beautify JS
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Beautified output" value={output} readOnly rows={16} placeholder="Beautified JavaScript will appear here" />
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

export default JsBeautifier
