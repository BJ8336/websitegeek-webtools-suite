import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('html-table-generator')

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function buildHtml({ rows, cols, header, striped, bordered, padding }) {
  const borderCss = bordered ? 'border: 1px solid #cbd5e1; border-collapse: collapse;' : 'border-collapse: collapse;'
  const cellBorder = bordered ? 'border: 1px solid #cbd5e1;' : ''
  const lines = []
  lines.push(`<style>`)
  lines.push(`  .generated-table { width: 100%; ${borderCss} }`)
  lines.push(`  .generated-table th, .generated-table td { ${cellBorder} padding: ${padding}px; text-align: left; }`)
  if (striped) lines.push(`  .generated-table tbody tr:nth-child(even) { background-color: #f8fafc; }`)
  if (header) lines.push(`  .generated-table th { background-color: #e2e8f0; font-weight: 600; }`)
  lines.push(`</style>`)
  lines.push(`<table class="generated-table">`)
  if (header) {
    lines.push('  <thead>')
    lines.push('    <tr>')
    for (let c = 0; c < cols; c++) lines.push(`      <th>${escapeHtml(`Header ${c + 1}`)}</th>`)
    lines.push('    </tr>')
    lines.push('  </thead>')
  }
  lines.push('  <tbody>')
  const bodyRows = header ? rows : rows
  for (let r = 0; r < bodyRows; r++) {
    lines.push('    <tr>')
    for (let c = 0; c < cols; c++) lines.push(`      <td>${escapeHtml(`Row ${r + 1}, Col ${c + 1}`)}</td>`)
    lines.push('    </tr>')
  }
  lines.push('  </tbody>')
  lines.push('</table>')
  return lines.join('\n')
}

function HtmlTableGenerator() {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [header, setHeader] = useState(true)
  const [striped, setStriped] = useState(true)
  const [bordered, setBordered] = useState(true)
  const [padding, setPadding] = useState(8)
  const [copied, setCopied] = useState(false)

  const html = useMemo(
    () => buildHtml({ rows, cols, header, striped, bordered, padding }),
    [rows, cols, header, striped, bordered, padding]
  )

  const handleCopy = async () => setCopied(await copyToClipboard(html))

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Rows
          <input
            type="number"
            min={1}
            max={20}
            value={rows}
            onChange={(e) => setRows(Math.min(20, Math.max(1, Number(e.target.value))))}
            className="w-20 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Columns
          <input
            type="number"
            min={1}
            max={10}
            value={cols}
            onChange={(e) => setCols(Math.min(10, Math.max(1, Number(e.target.value))))}
            className="w-20 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Cell padding (px)
          <input
            type="number"
            min={0}
            value={padding}
            onChange={(e) => setPadding(Math.max(0, Number(e.target.value)))}
            className="w-24 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-1.5 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} className="accent-indigo-600" />
          Header row
        </label>
        <label className="flex items-center gap-1.5 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={striped} onChange={(e) => setStriped(e.target.checked)} className="accent-indigo-600" />
          Striped rows
        </label>
        <label className="flex items-center gap-1.5 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={bordered} onChange={(e) => setBordered(e.target.checked)} className="accent-indigo-600" />
          Borders
        </label>
      </div>

      <div className="mb-6 overflow-x-auto rounded-lg border border-slate-200 p-3">
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>

      <CodeArea label="Generated markup" value={html} readOnly rows={12} />
      <button
        type="button"
        onClick={handleCopy}
        className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
      >
        {copied ? 'Copied!' : 'Copy to clipboard'}
      </button>
    </div>
  )
}

export default HtmlTableGenerator
