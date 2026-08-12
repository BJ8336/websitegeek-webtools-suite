import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('css-grid-generator')

function CssGridGenerator() {
  const [columns, setColumns] = useState(3)
  const [rows, setRows] = useState(2)
  const [columnGap, setColumnGap] = useState(12)
  const [rowGap, setRowGap] = useState(12)
  const [copied, setCopied] = useState(false)

  const gridTemplateColumns = `repeat(${columns}, 1fr)`
  const gridTemplateRows = `repeat(${rows}, minmax(60px, auto))`

  const cssOutput = useMemo(
    () =>
      `.container {\n  display: grid;\n  grid-template-columns: ${gridTemplateColumns};\n  grid-template-rows: ${gridTemplateRows};\n  column-gap: ${columnGap}px;\n  row-gap: ${rowGap}px;\n}`,
    [gridTemplateColumns, gridTemplateRows, columnGap, rowGap]
  )

  const handleCopy = async () => setCopied(await copyToClipboard(cssOutput))

  const cellCount = columns * rows

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Columns
          <input
            type="number"
            min={1}
            max={12}
            value={columns}
            onChange={(e) => setColumns(Math.min(12, Math.max(1, Number(e.target.value))))}
            className="w-20 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Rows
          <input
            type="number"
            min={1}
            max={12}
            value={rows}
            onChange={(e) => setRows(Math.min(12, Math.max(1, Number(e.target.value))))}
            className="w-20 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Column gap (px)
          <input
            type="number"
            min={0}
            value={columnGap}
            onChange={(e) => setColumnGap(Math.max(0, Number(e.target.value)))}
            className="w-24 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Row gap (px)
          <input
            type="number"
            min={0}
            value={rowGap}
            onChange={(e) => setRowGap(Math.max(0, Number(e.target.value)))}
            className="w-24 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
      </div>

      <div
        className="mb-6 rounded-lg border border-slate-300 p-3"
        style={{ display: 'grid', gridTemplateColumns, gridTemplateRows, columnGap, rowGap }}
      >
        {Array.from({ length: cellCount }, (_, i) => (
          <div
            key={i}
            className="flex items-center justify-center rounded-lg bg-indigo-100 text-sm font-medium text-indigo-700"
          >
            {i + 1}
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3">
        <pre className="flex-1 overflow-x-auto rounded-lg bg-slate-100 px-4 py-3 font-mono text-sm text-slate-800">
          {cssOutput}
        </pre>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          {copied ? 'Copied!' : 'Copy CSS'}
        </button>
      </div>
    </div>
  )
}

export default CssGridGenerator
