import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { jsonDiff } from '../../lib/jsonDiff'

const tool = getToolBySlug('json-diff')

function formatValue(value) {
  if (value === undefined) return '—'
  return JSON.stringify(value)
}

function JsonDiff() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [diffs, setDiffs] = useState(null)
  const [error, setError] = useState('')

  const handleCompare = () => {
    try {
      const a = JSON.parse(left)
      const b = JSON.parse(right)
      setDiffs(jsonDiff(a, b))
      setError('')
    } catch (err) {
      setDiffs(null)
      setError(err.message)
    }
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CodeArea label="Original JSON" value={left} onChange={setLeft} rows={14} placeholder="Paste the first JSON document here" />
        <CodeArea label="Changed JSON" value={right} onChange={setRight} rows={14} placeholder="Paste the second JSON document here" />
      </div>

      <button
        type="button"
        onClick={handleCompare}
        disabled={!left.trim() || !right.trim()}
        className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        Compare
      </button>

      {error && <p className="mt-3 text-sm text-red-600">Invalid JSON: {error}</p>}

      {diffs && diffs.length === 0 && (
        <div className="mt-4 max-w-md rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <p className="font-semibold">✓ No differences — the two documents are identical.</p>
        </div>
      )}

      {diffs && diffs.length > 0 && (
        <div className="mt-4 max-w-2xl overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2">Path</th>
                <th className="px-3 py-2">Change</th>
                <th className="px-3 py-2">Original</th>
                <th className="px-3 py-2">Changed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {diffs.map((d, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 font-mono text-xs text-slate-700">{d.path}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        d.type === 'added'
                          ? 'bg-green-100 text-green-700'
                          : d.type === 'removed'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {d.type}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-slate-500">{formatValue(d.oldValue)}</td>
                  <td className="px-3 py-2 font-mono text-xs text-slate-700">{formatValue(d.newValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default JsonDiff
