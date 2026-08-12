import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb, rgbToHsv, hsvToRgb } from '../../lib/color'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('color-picker')

function NumberField({ label, value, min, max, onChange, suffix = '' }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <span className="w-5 text-xs font-semibold uppercase text-slate-500">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-20 rounded-lg border border-slate-300 p-1.5 text-sm focus:border-indigo-500 focus:outline-none"
      />
      {suffix && <span className="text-xs text-slate-400">{suffix}</span>}
    </label>
  )
}

function CopyRow({ label, value }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex items-center gap-2">
      <code className="min-w-[10rem] font-mono text-sm text-slate-800">{value}</code>
      <button
        type="button"
        onClick={async () => {
          setCopied(await copyToClipboard(value))
          setTimeout(() => setCopied(false), 1200)
        }}
        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  )
}

function ColorPicker() {
  const [rgb, setRgb] = useState({ r: 51, g: 102, b: 255 })
  const [hexInput, setHexInput] = useState(rgbToHex({ r: 51, g: 102, b: 255 }))
  const [hexError, setHexError] = useState('')

  const hex = rgbToHex(rgb)
  const hsl = rgbToHsl(rgb)
  const hsv = rgbToHsv(rgb)

  const applyRgb = (next) => {
    setRgb(next)
    setHexInput(rgbToHex(next))
    setHexError('')
  }

  const handleHexInputChange = (value) => {
    setHexInput(value)
    try {
      setRgb(hexToRgb(value))
      setHexError('')
    } catch (err) {
      setHexError(err.message)
    }
  }

  const handleNativePicker = (value) => {
    const next = hexToRgb(value)
    setRgb(next)
    setHexInput(value)
    setHexError('')
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center gap-4">
            <input
              type="color"
              value={hex}
              onChange={(e) => handleNativePicker(e.target.value)}
              className="h-16 w-16 cursor-pointer rounded-lg border border-slate-300"
            />
            <div
              className="h-16 flex-1 rounded-lg border border-slate-300"
              style={{ backgroundColor: hex }}
            />
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Hex</span>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => handleHexInputChange(e.target.value)}
              spellCheck={false}
              className="w-40 rounded-lg border border-slate-300 p-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
          {hexError && <p className="mt-2 text-sm text-red-600">{hexError}</p>}

          <div className="mt-4 grid grid-cols-3 gap-3">
            <NumberField label="R" value={rgb.r} min={0} max={255} onChange={(v) => applyRgb({ ...rgb, r: v })} />
            <NumberField label="G" value={rgb.g} min={0} max={255} onChange={(v) => applyRgb({ ...rgb, g: v })} />
            <NumberField label="B" value={rgb.b} min={0} max={255} onChange={(v) => applyRgb({ ...rgb, b: v })} />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <NumberField label="H" value={hsl.h} min={0} max={360} onChange={(v) => applyRgb(hslToRgb({ ...hsl, h: v }))} />
            <NumberField label="S" value={hsl.s} min={0} max={100} suffix="%" onChange={(v) => applyRgb(hslToRgb({ ...hsl, s: v }))} />
            <NumberField label="L" value={hsl.l} min={0} max={100} suffix="%" onChange={(v) => applyRgb(hslToRgb({ ...hsl, l: v }))} />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <NumberField label="H" value={hsv.h} min={0} max={360} onChange={(v) => applyRgb(hsvToRgb({ ...hsv, h: v }))} />
            <NumberField label="S" value={hsv.s} min={0} max={100} suffix="%" onChange={(v) => applyRgb(hsvToRgb({ ...hsv, s: v }))} />
            <NumberField label="V" value={hsv.v} min={0} max={100} suffix="%" onChange={(v) => applyRgb(hsvToRgb({ ...hsv, v: v }))} />
          </div>
        </div>

        <div className="space-y-3">
          <CopyRow label="HEX" value={hex} />
          <CopyRow label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} />
          <CopyRow label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
          <CopyRow label="HSV" value={`hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`} />
        </div>
      </div>
    </div>
  )
}

export default ColorPicker
