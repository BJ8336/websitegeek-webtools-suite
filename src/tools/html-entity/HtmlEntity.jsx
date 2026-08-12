import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('html-entity')

function encodeHtmlEntities(text, encodeAllNonAscii) {
  let result = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
  if (encodeAllNonAscii) {
    result = Array.from(result)
      .map((ch) => (ch.codePointAt(0) > 127 ? `&#${ch.codePointAt(0)};` : ch))
      .join('')
  }
  return result
}

// Reuses the browser's own HTML parser (setting innerHTML on a <textarea>
// never executes scripts) rather than a hand-rolled entity table, so every
// named and numeric entity the browser itself understands decodes correctly.
function decodeHtmlEntities(text) {
  const el = document.createElement('textarea')
  el.innerHTML = text
  return el.value
}

function HtmlEntity() {
  const [mode, setMode] = useState('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [encodeAllNonAscii, setEncodeAllNonAscii] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleRun = () => {
    setCopied(false)
    setOutput(mode === 'encode' ? encodeHtmlEntities(input, encodeAllNonAscii) : decodeHtmlEntities(input))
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
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                mode === key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        {mode === 'encode' && (
          <label className="flex items-center gap-1.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={encodeAllNonAscii}
              onChange={(e) => setEncodeAllNonAscii(e.target.checked)}
              className="accent-indigo-600"
            />
            Also encode non-ASCII characters as numeric entities
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea
            label={mode === 'encode' ? 'Text with special characters' : 'Text with HTML entities'}
            value={input}
            onChange={setInput}
            rows={12}
          />
          <button
            type="button"
            onClick={handleRun}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {mode === 'encode' ? 'Encode' : 'Decode'}
          </button>
        </div>

        <div>
          <CodeArea label="Output" value={output} readOnly rows={12} placeholder="Output will appear here" />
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

export default HtmlEntity
