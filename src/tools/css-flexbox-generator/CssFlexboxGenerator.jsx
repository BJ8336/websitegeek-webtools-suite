import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('css-flexbox-generator')

const DIRECTIONS = ['row', 'row-reverse', 'column', 'column-reverse']
const JUSTIFY = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']
const ALIGN = ['stretch', 'flex-start', 'center', 'flex-end', 'baseline']
const WRAP = ['nowrap', 'wrap', 'wrap-reverse']

function Select({ label, value, options, onChange }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-slate-700">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  )
}

function CssFlexboxGenerator() {
  const [direction, setDirection] = useState('row')
  const [justify, setJustify] = useState('flex-start')
  const [align, setAlign] = useState('stretch')
  const [wrap, setWrap] = useState('nowrap')
  const [gap, setGap] = useState(12)
  const [itemCount, setItemCount] = useState(4)
  const [copied, setCopied] = useState(false)

  const cssOutput = useMemo(
    () =>
      `.container {\n  display: flex;\n  flex-direction: ${direction};\n  justify-content: ${justify};\n  align-items: ${align};\n  flex-wrap: ${wrap};\n  gap: ${gap}px;\n}`,
    [direction, justify, align, wrap, gap]
  )

  const handleCopy = async () => setCopied(await copyToClipboard(cssOutput))

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Select label="direction" value={direction} options={DIRECTIONS} onChange={setDirection} />
        <Select label="justify-content" value={justify} options={JUSTIFY} onChange={setJustify} />
        <Select label="align-items" value={align} options={ALIGN} onChange={setAlign} />
        <Select label="flex-wrap" value={wrap} options={WRAP} onChange={setWrap} />
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          gap (px)
          <input
            type="number"
            min={0}
            value={gap}
            onChange={(e) => setGap(Math.max(0, Number(e.target.value)))}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Items
          <input
            type="number"
            min={1}
            max={12}
            value={itemCount}
            onChange={(e) => setItemCount(Math.min(12, Math.max(1, Number(e.target.value))))}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
      </div>

      <div
        className="mb-6 min-h-[12rem] rounded-lg border border-slate-300 p-3"
        style={{ display: 'flex', flexDirection: direction, justifyContent: justify, alignItems: align, flexWrap: wrap, gap }}
      >
        {Array.from({ length: itemCount }, (_, i) => (
          <div
            key={i}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-medium text-indigo-700"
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

export default CssFlexboxGenerator
