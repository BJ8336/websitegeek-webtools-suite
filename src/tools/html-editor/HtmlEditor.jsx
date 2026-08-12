import { useEffect, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'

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

  useEffect(() => {
    const id = setTimeout(() => setDoc(buildDoc(html, css, js)), 400)
    return () => clearTimeout(id)
  }, [html, css, js])

  return (
    <div>
      <ToolHeader tool={tool} />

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
