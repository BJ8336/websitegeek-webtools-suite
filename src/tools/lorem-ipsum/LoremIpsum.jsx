import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { generateLoremIpsum } from '../../lib/loremIpsum'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('lorem-ipsum')

const MODES = [
  { key: 'words', label: 'Words' },
  { key: 'sentences', label: 'Sentences' },
  { key: 'paragraphs', label: 'Paragraphs' },
]

const DEFAULT_COUNTS = { words: 50, sentences: 5, paragraphs: 3 }

function LoremIpsum() {
  const [mode, setMode] = useState('paragraphs')
  const [count, setCount] = useState(DEFAULT_COUNTS.paragraphs)
  const [classicOpening, setClassicOpening] = useState(true)
  const [htmlWrap, setHtmlWrap] = useState(false)
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const handleModeChange = (nextMode) => {
    setMode(nextMode)
    setCount(DEFAULT_COUNTS[nextMode])
    setOutput('')
  }

  const handleGenerate = () => {
    setCopied(false)
    setOutput(generateLoremIpsum({ mode, count: Math.max(1, count), classicOpening, htmlWrap }))
  }

  const handleCopy = async () => setCopied(await copyToClipboard(output))

  const wordCount = useMemo(() => (output.trim() ? output.trim().split(/\s+/).length : 0), [output])

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div className="flex gap-2">
          {MODES.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => handleModeChange(option.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                mode === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Count
          <input
            type="number"
            min={1}
            max={200}
            value={count}
            onChange={(e) => setCount(Math.min(200, Math.max(1, Number(e.target.value))))}
            className="w-24 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>

        <label className="flex items-center gap-1.5 pb-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={classicOpening}
            onChange={(e) => setClassicOpening(e.target.checked)}
            className="accent-indigo-600"
          />
          Start with &ldquo;Lorem ipsum dolor sit amet&hellip;&rdquo;
        </label>

        {mode === 'paragraphs' && (
          <label className="flex items-center gap-1.5 pb-2 text-sm text-slate-700">
            <input type="checkbox" checked={htmlWrap} onChange={(e) => setHtmlWrap(e.target.checked)} className="accent-indigo-600" />
            Wrap paragraphs in &lt;p&gt; tags
          </label>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700"
        >
          Generate
        </button>
      </div>

      {output && (
        <div>
          <CodeArea label="Placeholder text" value={output} readOnly rows={14} />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy to clipboard'}
            </button>
            <span className="text-xs text-slate-500">{wordCount} words</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default LoremIpsum
