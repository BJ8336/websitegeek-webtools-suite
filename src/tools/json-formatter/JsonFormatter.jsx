import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('json-formatter')
const INDENT_OPTIONS = [
  { key: '2', label: '2 spaces', value: 2 },
  { key: '4', label: '4 spaces', value: 4 },
  { key: 'tab', label: 'Tab', value: '\t' },
]

function JsonFormatter() {
  const [input, setInput] = useState('')
  const [indent, setIndent] = useState('2')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleFormat = () => {
    setCopied(false)
    try {
      const parsed = JSON.parse(input)
      const indentValue = INDENT_OPTIONS.find((o) => o.key === indent).value
      setOutput(JSON.stringify(parsed, null, indentValue))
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

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="JSON input" value={input} onChange={setInput} placeholder='{"example": "paste your JSON here"}' rows={16} />

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Indent</span>
            <div className="flex gap-2">
              {INDENT_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setIndent(option.key)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    indent === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleFormat}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Format JSON
          </button>

          {error && <p className="mt-3 text-sm text-red-600">Invalid JSON: {error}</p>}
        </div>

        <div>
          <CodeArea label="Formatted output" value={output} readOnly rows={16} placeholder="Formatted JSON will appear here" />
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

export default JsonFormatter
