import { useEffect, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('html-editor')

const SAMPLE_HTML = '<h1>Hello world</h1>\n<p>Edit the HTML, CSS, and JS panels — the preview updates as you type.</p>\n<button id="btn">Click me</button>'
const SAMPLE_CSS = 'body {\n  font-family: system-ui, sans-serif;\n  padding: 1.5rem;\n  color: #1e293b;\n}\nbutton {\n  background: #4f46e5;\n  color: white;\n  border: none;\n  padding: 0.5rem 1rem;\n  border-radius: 0.5rem;\n  cursor: pointer;\n}'
const SAMPLE_JS = "document.getElementById('btn').addEventListener('click', () => {\n  alert('Button clicked!')\n})"

function Panel({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={12}
        spellCheck={false}
        className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
      />
    </label>
  )
}

function buildDoc(html, css, js) {
  return `<!doctype html>\n<html>\n<head>\n<meta charset="UTF-8">\n<style>\n${css}\n</style>\n</head>\n<body>\n${html}\n<script>\n${js}\n<\/script>\n</body>\n</html>`
}

function HtmlEditor() {
  const [html, setHtml] = useState(SAMPLE_HTML)
  const [css, setCss] = useState(SAMPLE_CSS)
  const [js, setJs] = useState(SAMPLE_JS)
  const [doc, setDoc] = useState(() => buildDoc(SAMPLE_HTML, SAMPLE_CSS, SAMPLE_JS))
  const [formatting, setFormatting] = useState(false)
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  useEffect(() => {
    const id = setTimeout(() => setDoc(buildDoc(html, css, js)), 400)
    return () => clearTimeout(id)
  }, [html, css, js])

  const handleDownload = () => {
    if (!isPro) return openUpgradeModal()
    downloadBlob('index.html', buildDoc(html, css, js), 'text/html')
  }

  const handleFormat = async () => {
    if (!isPro) return openUpgradeModal()
    setFormatting(true)
    try {
      const beautify = await import('js-beautify')
      setHtml(beautify.html(html, { indent_size: 2 }))
      setCss(beautify.css(css, { indent_size: 2 }))
      setJs(beautify.js(js, { indent_size: 2 }))
    } finally {
      setFormatting(false)
    }
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free="Live preview across HTML, CSS, and JS panels, exactly as today."
        pro="Download the combined page as a single .html file, plus one-click formatting for all three panels."
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleFormat}
          disabled={formatting}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
        >
          {formatting ? 'Formatting…' : 'Format code'} {!isPro && '🔒'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          Download .html {!isPro && '🔒'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Panel label="HTML" value={html} onChange={setHtml} />
          <Panel label="CSS" value={css} onChange={setCss} />
          <Panel label="JavaScript" value={js} onChange={setJs} />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Live preview</span>
          <iframe
            title="Live preview"
            srcDoc={doc}
            sandbox="allow-scripts"
            className="h-[40.5rem] w-full rounded-lg border border-slate-300 bg-white"
          />
        </div>
      </div>
    </div>
  )
}

export default HtmlEditor
