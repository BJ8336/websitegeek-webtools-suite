import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { slugify } from '../../lib/slugify'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('slugify')

const SEPARATORS = [
  { key: '-', label: 'Hyphen (-)' },
  { key: '_', label: 'Underscore (_)' },
  { key: '', label: 'None' },
]

const CASE_OPTIONS = [
  { key: 'lower', label: 'lowercase' },
  { key: 'upper', label: 'UPPERCASE' },
  { key: 'preserve', label: 'Preserve case' },
]

function Slugify() {
  const [input, setInput] = useState('')
  const [separator, setSeparator] = useState('-')
  const [caseMode, setCaseMode] = useState('lower')
  const [latinize, setLatinize] = useState(true)
  const [copied, setCopied] = useState(false)

  const slug = useMemo(() => slugify(input, { separator, caseMode, latinize }), [input, separator, caseMode, latinize])

  const handleCopy = async () => {
    setCopied(await copyToClipboard(slug))
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Text</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 10 Best Café Recipes for Summer!"
          className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>

      <div className="mt-4 flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Separator
          <select
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {SEPARATORS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Case
          <select
            value={caseMode}
            onChange={(e) => setCaseMode(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {CASE_OPTIONS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={latinize} onChange={(e) => setLatinize(e.target.checked)} className="accent-indigo-600" />
          Latinize accented characters (é → e)
        </label>
      </div>

      <div className="mt-6">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Slug</span>
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm text-slate-800">
            {slug || <span className="text-slate-400">Slug will appear here</span>}
          </code>
          {slug && (
            <button
              type="button"
              onClick={handleCopy}
              className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Slugify
