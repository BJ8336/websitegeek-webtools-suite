import { useEffect, useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { getZonedParts, zonedTimeToUtc, listTimeZones, getLocalTimeZone } from '../../lib/timezone'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('unix-timestamp')
const TIME_ZONES = listTimeZones()

function pad(n) {
  return String(n).padStart(2, '0')
}

function partsToDateInputValue(parts) {
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`
}

function partsToTimeInputValue(parts) {
  return `${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}`
}

function NowClock() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
      Current Unix time: <code className="font-mono font-semibold">{Math.floor(now / 1000)}</code>
      <span className="mx-2 text-slate-300">|</span>
      {new Date(now).toISOString()}
    </div>
  )
}

function UnixTimestamp() {
  const [timestampMs, setTimestampMs] = useState(Date.now())
  const [unit, setUnit] = useState('seconds')
  const [timeZone, setTimeZone] = useState(getLocalTimeZone())
  const [timestampInput, setTimestampInput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const zonedParts = useMemo(() => getZonedParts(new Date(timestampMs), timeZone), [timestampMs, timeZone])
  const dateInputValue = partsToDateInputValue(zonedParts)
  const timeInputValue = partsToTimeInputValue(zonedParts)

  useEffect(() => {
    setTimestampInput(unit === 'seconds' ? String(Math.round(timestampMs / 1000)) : String(timestampMs))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timestampMs, unit])

  const handleTimestampInputChange = (value) => {
    setTimestampInput(value)
    setCopied(false)
    const num = Number(value)
    if (!value.trim() || !Number.isFinite(num)) {
      setError(value.trim() ? 'Enter a valid number' : '')
      return
    }
    setError('')
    setTimestampMs(unit === 'seconds' ? num * 1000 : num)
  }

  const handleUnitChange = (nextUnit) => {
    setUnit(nextUnit)
  }

  const handleDateOrTimeChange = (dateStr, timeStr) => {
    setCopied(false)
    const [y, mo, d] = dateStr.split('-').map(Number)
    const [h, mi, s] = timeStr.split(':').map(Number)
    if (!y || !mo || !d || Number.isNaN(h) || Number.isNaN(mi)) return
    const utcMs = zonedTimeToUtc(y, mo, d, h, mi, s || 0, timeZone)
    setTimestampMs(utcMs)
    setError('')
  }

  const handleCopy = async () => {
    setCopied(await copyToClipboard(timestampInput))
  }

  const handleUseNow = () => {
    setTimestampMs(Date.now())
    setCopied(false)
    setError('')
  }

  const isoString = new Date(timestampMs).toISOString()

  return (
    <div>
      <ToolHeader tool={tool} />

      <NowClock />

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Timezone
          <select
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
            className="max-w-xs rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {TIME_ZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={handleUseNow}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          Use current time
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Unix timestamp</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={timestampInput}
              onChange={(e) => handleTimestampInputChange(e.target.value)}
              spellCheck={false}
              className="flex-1 rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={unit}
              onChange={(e) => handleUnitChange(e.target.value)}
              className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="seconds">Seconds</option>
              <option value="milliseconds">Milliseconds</option>
            </select>
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <button
            type="button"
            onClick={handleCopy}
            className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            {copied ? 'Copied!' : 'Copy timestamp'}
          </button>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Date &amp; time in {timeZone}</span>
          <div className="flex gap-2">
            <input
              type="date"
              value={dateInputValue}
              onChange={(e) => handleDateOrTimeChange(e.target.value, timeInputValue)}
              className="rounded-lg border border-slate-300 p-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="time"
              step="1"
              value={timeInputValue}
              onChange={(e) => handleDateOrTimeChange(dateInputValue, e.target.value)}
              className="rounded-lg border border-slate-300 p-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            ISO 8601 (UTC): <code className="font-mono">{isoString}</code>
          </p>
        </div>
      </div>
    </div>
  )
}

export default UnixTimestamp
