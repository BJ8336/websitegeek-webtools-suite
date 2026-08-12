import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'

const tool = getToolBySlug('regex-tester')
const FLAG_OPTIONS = [
  { key: 'g', label: 'g — global' },
  { key: 'i', label: 'i — case insensitive' },
  { key: 'm', label: 'm — multiline' },
  { key: 's', label: 's — dot matches newline' },
  { key: 'u', label: 'u — unicode' },
]

function useRegexMatches(pattern, flags, testString) {
  return useMemo(() => {
    if (!pattern) return { matches: [], error: '', segments: [{ text: testString, matchIndex: -1 }] }
    let regex
    try {
      regex = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`)
    } catch (err) {
      return { matches: [], error: err.message, segments: [{ text: testString, matchIndex: -1 }] }
    }

    const matches = []
    let match
    let lastIndex = 0
    const segments = []
    let guard = 0

    while ((match = regex.exec(testString)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ text: testString.slice(lastIndex, match.index), matchIndex: -1 })
      }
      segments.push({ text: match[0], matchIndex: matches.length })
      matches.push({ text: match[0], index: match.index, groups: match.slice(1), namedGroups: match.groups })
      lastIndex = match.index + Math.max(match[0].length, 1)
      regex.lastIndex = lastIndex

      guard += 1
      if (guard > 5000) break // safety valve against pathological zero-width-match loops
      if (!flags.includes('g')) break
    }

    if (lastIndex < testString.length) {
      segments.push({ text: testString.slice(lastIndex), matchIndex: -1 })
    }

    return { matches, error: '', segments: segments.length ? segments : [{ text: testString, matchIndex: -1 }] }
  }, [pattern, flags, testString])
}

function RegexTester() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState('g')
  const [testString, setTestString] = useState('')

  const { matches, error, segments } = useRegexMatches(pattern, flags, testString)

  const toggleFlag = (flag) => {
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, '') : prev + flag))
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Regular expression</span>
        <div className="flex items-center gap-1 rounded-lg border border-slate-300 p-1 focus-within:border-indigo-500">
          <span className="pl-2 font-mono text-slate-400">/</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="pattern"
            spellCheck={false}
            className="flex-1 border-0 p-1.5 font-mono text-sm text-slate-800 focus:outline-none"
          />
          <span className="font-mono text-slate-400">/{flags}</span>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">Invalid regex: {error}</p>}
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        {FLAG_OPTIONS.map((option) => (
          <label key={option.key} className="flex items-center gap-1.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={flags.includes(option.key)}
              onChange={() => toggleFlag(option.key)}
              className="accent-indigo-600"
            />
            {option.label}
          </label>
        ))}
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Test string</span>
        <textarea
          value={testString}
          onChange={(e) => setTestString(e.target.value)}
          rows={8}
          placeholder="Paste text to test the pattern against"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>

      <div className="mt-4">
        <p className="mb-1.5 text-sm font-medium text-slate-700">Highlighted matches ({matches.length})</p>
        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed">
          {testString
            ? segments.map((seg, i) =>
                seg.matchIndex === -1 ? (
                  <span key={i}>{seg.text}</span>
                ) : (
                  <mark key={i} className="rounded bg-indigo-200 px-0.5 text-indigo-900">
                    {seg.text}
                  </mark>
                )
              )
            : <span className="text-slate-400">Matches will be highlighted here</span>}
        </pre>
      </div>

      {matches.length > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 text-sm font-medium text-slate-700">Match details</p>
          <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Match</th>
                  <th className="px-3 py-2">Index</th>
                  <th className="px-3 py-2">Groups</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {matches.map((m, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 text-slate-500">{i + 1}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-800">{m.text}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-600">{m.index}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-600">
                      {m.namedGroups
                        ? Object.entries(m.namedGroups)
                            .map(([k, v]) => `${k}=${v ?? '—'}`)
                            .join(', ')
                        : m.groups.length
                          ? m.groups.map((g) => g ?? '—').join(', ')
                          : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default RegexTester
