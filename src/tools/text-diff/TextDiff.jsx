import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'

const tool = getToolBySlug('text-diff')

function DiffOutput({ parts }) {
  return (
    <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed">
      {parts.map((part, i) => {
        if (part.added) {
          return (
            <span key={i} className="bg-green-100 text-green-800">
              {part.value}
            </span>
          )
        }
        if (part.removed) {
          return (
            <span key={i} className="bg-red-100 text-red-800 line-through">
              {part.value}
            </span>
          )
        }
        return <span key={i}>{part.value}</span>
      })}
    </pre>
  )
}

function TextDiff() {
  const [mode, setMode] = useState('lines')
  const [original, setOriginal] = useState('')
  const [changed, setChanged] = useState('')
  const [parts, setParts] = useState(null)
  const [error, setError] = useState('')

  const handleCompare = async () => {
    try {
      const jsdiff = await import('diff')
      const result = mode === 'lines' ? jsdiff.diffLines(original, changed) : jsdiff.diffWords(original, changed)
      setParts(result)
      setError('')
    } catch (err) {
      setParts(null)
      setError(err?.message || 'Could not compare that text.')
    }
  }

  const countUnits = (value) => (mode === 'lines' ? value.split('\n').filter((l) => l.length > 0).length : value.trim().split(/\s+/).filter(Boolean).length)

  const stats = parts
    ? parts.reduce(
        (acc, part) => {
          if (part.added) acc.additions += countUnits(part.value)
          if (part.removed) acc.removals += countUnits(part.value)
          return acc
        },
        { additions: 0, removals: 0 }
      )
    : null

  const unitLabel = mode === 'lines' ? 'lines' : 'words'

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex gap-2">
        {[
          { key: 'lines', label: 'Line diff' },
          { key: 'words', label: 'Word diff' },
        ].map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => {
              setMode(option.key)
              setParts(null)
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CodeArea label="Original" value={original} onChange={setOriginal} rows={12} placeholder="Paste the original text here" />
        <CodeArea label="Changed" value={changed} onChange={setChanged} rows={12} placeholder="Paste the changed text here" />
      </div>

      <button
        type="button"
        onClick={handleCompare}
        disabled={!original.trim() && !changed.trim()}
        className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        Compare
      </button>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {parts && (
        <div className="mt-6">
          {stats && (
            <p className="mb-2 text-sm text-slate-600">
              <span className="font-semibold text-green-700">
                +{stats.additions} {unitLabel} added
              </span>
              {' · '}
              <span className="font-semibold text-red-700">
                -{stats.removals} {unitLabel} removed
              </span>
            </p>
          )}
          <DiffOutput parts={parts} />
        </div>
      )}
    </div>
  )
}

export default TextDiff
