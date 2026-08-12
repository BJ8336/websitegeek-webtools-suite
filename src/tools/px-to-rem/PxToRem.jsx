import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('px-to-rem')

function formatRem(value) {
  return `${Number(value.toFixed(4))}rem`
}

function QuickConverter({ baseSize }) {
  const [px, setPx] = useState('16')
  const [rem, setRem] = useState('1')
  const [lastEdited, setLastEdited] = useState('px')

  const handlePxChange = (value) => {
    setPx(value)
    setLastEdited('px')
    const n = Number(value)
    if (value.trim() && Number.isFinite(n)) setRem(String(Number((n / baseSize).toFixed(4))))
  }

  const handleRemChange = (value) => {
    setRem(value)
    setLastEdited('rem')
    const n = Number(value)
    if (value.trim() && Number.isFinite(n)) setPx(String(Number((n * baseSize).toFixed(4))))
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <span className="font-medium">Pixels</span>
        <input
          type="text"
          value={px}
          onChange={(e) => handlePxChange(e.target.value)}
          className="w-28 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <span className="text-slate-400">px</span>
      </label>
      <span className="text-slate-300">=</span>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <span className="font-medium">REM</span>
        <input
          type="text"
          value={rem}
          onChange={(e) => handleRemChange(e.target.value)}
          className="w-28 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <span className="text-slate-400">rem</span>
      </label>
      <span className="text-xs text-slate-400">
        {lastEdited === 'px' ? 'Editing pixels' : 'Editing rem'}
      </span>
    </div>
  )
}

function BatchConverter({ baseSize }) {
  const [input, setInput] = useState('')

  const output = useMemo(() => {
    if (!input.trim()) return ''
    return input.replace(/(-?[\d.]+)px/g, (match, numStr) => {
      const n = Number(numStr)
      if (!Number.isFinite(n)) return match
      if (n === 0) return '0'
      return formatRem(n / baseSize)
    })
  }, [input, baseSize])

  const [copied, setCopied] = useState(false)
  const handleCopy = async () => setCopied(await copyToClipboard(output))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <CodeArea
        label="CSS with px values"
        value={input}
        onChange={setInput}
        rows={12}
        placeholder={'.card {\n  padding: 24px;\n  font-size: 18px;\n  border-radius: 8px;\n}'}
      />
      <div>
        <CodeArea label="Converted to rem" value={output} readOnly rows={12} placeholder="Converted CSS will appear here" />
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
  )
}

function PxToRem() {
  const [baseSize, setBaseSize] = useState(16)
  const [mode, setMode] = useState('quick')

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Root font size
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              value={baseSize}
              onChange={(e) => setBaseSize(Math.max(1, Number(e.target.value)))}
              className="w-24 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <span className="text-slate-400">px (browser default is 16px)</span>
          </div>
        </label>

        <div className="flex gap-2">
          {[
            { key: 'quick', label: 'Quick convert' },
            { key: 'batch', label: 'Convert a CSS block' },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setMode(option.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                mode === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'quick' ? <QuickConverter baseSize={baseSize} /> : <BatchConverter baseSize={baseSize} />}
    </div>
  )
}

export default PxToRem
