import { useEffect, useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { describeCron, buildCronExpression, MINUTES, HOURS, DAYS_OF_MONTH, MONTHS, WEEKDAYS } from '../../lib/cron'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('cron-generator')

const FIELD_DEFS = [
  { key: 'minute', label: 'Minute', options: MINUTES.map((v) => ({ value: v, label: String(v) })) },
  { key: 'hour', label: 'Hour', options: HOURS.map((v) => ({ value: v, label: String(v) })) },
  { key: 'dayOfMonth', label: 'Day of month', options: DAYS_OF_MONTH.map((v) => ({ value: v, label: String(v) })) },
  { key: 'month', label: 'Month', options: MONTHS },
  { key: 'dayOfWeek', label: 'Day of week', options: WEEKDAYS },
]

function useDescription(expression) {
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    if (!expression.trim()) {
      setDescription('')
      setError('')
      return
    }
    describeCron(expression)
      .then((desc) => {
        if (!cancelled) {
          setDescription(desc)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDescription('')
          setError(err.message)
        }
      })
    return () => {
      cancelled = true
    }
  }, [expression])

  return { description, error }
}

function BuildMode() {
  const [fields, setFields] = useState({
    minute: { mode: 'specific', value: 0 },
    hour: { mode: 'every', value: 0 },
    dayOfMonth: { mode: 'every', value: 1 },
    month: { mode: 'every', value: 1 },
    dayOfWeek: { mode: 'every', value: 0 },
  })
  const [copied, setCopied] = useState(false)

  const expression = useMemo(
    () => buildCronExpression(FIELD_DEFS.map((def) => fields[def.key])),
    [fields]
  )
  const { description, error } = useDescription(expression)

  const setFieldMode = (key, mode) => {
    setFields((prev) => ({ ...prev, [key]: { ...prev[key], mode } }))
    setCopied(false)
  }
  const setFieldValue = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: { ...prev[key], value: Number(value) } }))
    setCopied(false)
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {FIELD_DEFS.map((def) => {
          const field = fields[def.key]
          return (
            <div key={def.key} className="rounded-lg border border-slate-200 p-3">
              <p className="mb-2 text-sm font-semibold text-slate-700">{def.label}</p>
              <div className="mb-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setFieldMode(def.key, 'every')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    field.mode === 'every' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Every
                </button>
                <button
                  type="button"
                  onClick={() => setFieldMode(def.key, 'specific')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    field.mode === 'specific' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  At
                </button>
              </div>
              {field.mode === 'specific' && (
                <select
                  value={field.value}
                  onChange={(e) => setFieldValue(def.key, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {def.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <code className="rounded-lg bg-slate-100 px-4 py-2.5 font-mono text-sm text-slate-800">{expression}</code>
        <button
          type="button"
          onClick={async () => setCopied(await copyToClipboard(expression))}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {description && (
        <p className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-800">{description}</p>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  )
}

function DecodeMode() {
  const [input, setInput] = useState('')
  const { description, error } = useDescription(input)

  return (
    <div className="max-w-xl">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Cron expression</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="*/15 9-17 * * 1-5"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>
      {description && (
        <p className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-800">{description}</p>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  )
}

function CronGenerator() {
  const [mode, setMode] = useState('build')

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 flex gap-2">
        {[
          { key: 'build', label: 'Build' },
          { key: 'decode', label: 'Decode' },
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

      {mode === 'build' ? <BuildMode /> : <DecodeMode />}
    </div>
  )
}

export default CronGenerator
