import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { inlineCss } from '../../lib/cssInliner'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('css-inliner')

const SAMPLE_HTML = '<div class="card">\n  <h1>Welcome</h1>\n  <p class="highlight">This paragraph gets highlighted.</p>\n  <a href="#" class="button">Click here</a>\n</div>'
const SAMPLE_CSS = '.card { font-family: sans-serif; padding: 16px; border: 1px solid #ddd; }\nh1 { color: #1e293b; font-size: 24px; }\np { color: #475569; line-height: 1.5; }\n.highlight { background: #fef9c3; padding: 4px; }\n.button { display: inline-block; background: #4f46e5; color: white; padding: 8px 16px; text-decoration: none; border-radius: 4px; }'

function CssInliner() {
  const [html, setHtml] = useState('')
  const [css, setCss] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleInline = async () => {
    setCopied(false)
    setBusy(true)
    try {
      setOutput(await inlineCss(html, css))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not inline that CSS.')
    }
    setBusy(false)
  }

  const handleLoadSample = () => {
    setHtml(SAMPLE_HTML)
    setCss(SAMPLE_CSS)
  }

  const handleCopy = async () => setCopied(await copyToClipboard(output))

  return (
    <div>
      <ToolHeader tool={tool} />

      <p className="mb-4 text-sm text-slate-500">
        Matches selectors the same way a browser does (including specificity), and leaves @media / @keyframes
        rules in a &lt;style&gt; block since those can&rsquo;t be inlined onto a single element.
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CodeArea label="HTML" value={html} onChange={setHtml} rows={12} placeholder="Paste your HTML here" />
        <CodeArea label="CSS" value={css} onChange={setCss} rows={12} placeholder="Paste your CSS here" />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={handleInline}
          disabled={!html.trim() || !css.trim() || busy}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? 'Inlining…' : 'Inline CSS'}
        </button>
        <button type="button" onClick={handleLoadSample} className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700">
          Load sample
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {output && (
        <div className="mt-6">
          <CodeArea label="HTML with inlined styles" value={output} readOnly rows={16} />
          <button
            type="button"
            onClick={handleCopy}
            className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            {copied ? 'Copied!' : 'Copy to clipboard'}
          </button>
        </div>
      )}
    </div>
  )
}

export default CssInliner
