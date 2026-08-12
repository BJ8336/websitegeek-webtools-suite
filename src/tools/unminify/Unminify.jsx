import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('unminify')

const FORMATS = [
  { key: 'javascript', label: 'JavaScript' },
  { key: 'json', label: 'JSON' },
  { key: 'html', label: 'HTML/XML' },
  { key: 'css', label: 'CSS' },
]

async function unminify(format, code) {
  if (format === 'json') {
    return JSON.stringify(JSON.parse(code), null, 2)
  }
  const beautify = await import('js-beautify')
  if (format === 'javascript') return beautify.js(code, { indent_size: 2 })
  if (format === 'html') return beautify.html(code, { indent_size: 2 })
  return beautify.css(code, { indent_size: 2 })
}

function Unminify() {
  const [format, setFormat] = useState('javascript')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleUnminify = async () => {
    setCopied(false)
    try {
      setOutput(await unminify(format, input))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not reverse-minify that code.')
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex gap-2">
        {FORMATS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => {
              setFormat(option.key)
              setOutput('')
              setError('')
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              format === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="Minified code" value={input} onChange={setInput} rows={16} placeholder="Paste minified code here" />
          <button
            type="button"
            onClick={handleUnminify}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Unminify
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Readable output" value={output} readOnly rows={16} placeholder="Beautified code will appear here" />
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

export default Unminify
