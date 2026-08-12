import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { BASES, parseInBase, formatInBase } from '../../lib/numberBase'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('number-base-converter')

function useConversion(input, inputBase) {
  return useMemo(() => {
    if (!input.trim()) return { results: null, error: '' }
    try {
      const value = parseInBase(input, inputBase)
      const results = {}
      for (const base of BASES) results[base.key] = formatInBase(value, base.key)
      return { results, error: '' }
    } catch (err) {
      return { results: null, error: err.message }
    }
  }, [input, inputBase])
}

function NumberBaseConverter() {
  const [inputBase, setInputBase] = useState(10)
  const [input, setInput] = useState('')
  const [copiedKey, setCopiedKey] = useState('')

  const { results, error } = useConversion(input, inputBase)

  const handleCopy = async (key, value) => {
    const ok = await copyToClipboard(value)
    setCopiedKey(ok ? key : '')
    setTimeout(() => setCopiedKey(''), 1500)
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex gap-2">
        {BASES.map((base) => (
          <button
            key={base.key}
            type="button"
            onClick={() => setInputBase(base.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              inputBase === base.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {base.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={`Enter a ${BASES.find((b) => b.key === inputBase).label.toLowerCase()} number`}
        spellCheck={false}
        className="w-full max-w-md rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
      />
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {results && (
        <div className="mt-6 space-y-3">
          {BASES.map((base) => (
            <div key={base.key} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
              <span className="w-28 shrink-0 text-sm font-semibold text-slate-700">{base.label}</span>
              <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm text-slate-800">{results[base.key]}</code>
              <button
                type="button"
                onClick={() => handleCopy(base.key, results[base.key])}
                className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                {copiedKey === base.key ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default NumberBaseConverter
