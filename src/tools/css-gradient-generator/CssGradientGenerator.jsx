import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('css-gradient-generator')
let nextId = 0

function makeStop(color, position) {
  nextId += 1
  return { id: nextId, color, position }
}

function CssGradientGenerator() {
  const [type, setType] = useState('linear')
  const [angle, setAngle] = useState(90)
  const [radialShape, setRadialShape] = useState('circle')
  const [stops, setStops] = useState([makeStop('#6366f1', 0), makeStop('#ec4899', 100)])
  const [copied, setCopied] = useState(false)

  const gradientCss = useMemo(() => {
    const stopList = [...stops].sort((a, b) => a.position - b.position).map((s) => `${s.color} ${s.position}%`).join(', ')
    return type === 'linear' ? `linear-gradient(${angle}deg, ${stopList})` : `radial-gradient(${radialShape}, ${stopList})`
  }, [type, angle, radialShape, stops])

  const cssOutput = `background: ${gradientCss};`

  const updateStop = (id, patch) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }
  const addStop = () => {
    setStops((prev) => [...prev, makeStop('#ffffff', 50)])
  }
  const removeStop = (id) => {
    setStops((prev) => (prev.length > 2 ? prev.filter((s) => s.id !== id) : prev))
  }

  const handleCopy = async () => setCopied(await copyToClipboard(cssOutput))

  return (
    <div>
      <ToolHeader tool={tool} />

      <div
        className="mb-6 h-48 w-full rounded-lg border border-slate-300"
        style={{ background: gradientCss }}
      />

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div className="flex gap-2">
          {[
            { key: 'linear', label: 'Linear' },
            { key: 'radial', label: 'Radial' },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setType(option.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                type === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {type === 'linear' ? (
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Angle: {angle}°
            <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-48" />
          </label>
        ) : (
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Shape
            <select
              value={radialShape}
              onChange={(e) => setRadialShape(e.target.value)}
              className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="circle">Circle</option>
              <option value="ellipse">Ellipse</option>
            </select>
          </label>
        )}
      </div>

      <div className="mb-4 space-y-2">
        <p className="text-sm font-medium text-slate-700">Color stops</p>
        {stops.map((stop) => (
          <div key={stop.id} className="flex items-center gap-3">
            <input
              type="color"
              value={stop.color}
              onChange={(e) => updateStop(stop.id, { color: e.target.value })}
              className="h-9 w-9 cursor-pointer rounded border border-slate-300"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={stop.position}
              onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
              className="w-40"
            />
            <span className="w-10 text-sm text-slate-600">{stop.position}%</span>
            <button
              type="button"
              onClick={() => removeStop(stop.id)}
              disabled={stops.length <= 2}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-40"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addStop}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          + Add color stop
        </button>
      </div>

      <div className="flex items-center gap-3">
        <code className="flex-1 overflow-x-auto rounded-lg bg-slate-100 px-4 py-2.5 font-mono text-sm text-slate-800">
          {cssOutput}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          {copied ? 'Copied!' : 'Copy CSS'}
        </button>
      </div>
    </div>
  )
}

export default CssGradientGenerator
