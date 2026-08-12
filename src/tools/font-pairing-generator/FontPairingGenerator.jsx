import { useEffect, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { CURATED_PAIRINGS, FONT_LIST, buildFontsUrl, buildCssSnippet } from '../../lib/googleFonts'
import { copyToClipboard } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'

const tool = getToolBySlug('font-pairing-generator')

const SAMPLE_HEADING = 'Design with confidence'
const SAMPLE_BODY =
  'The right typefaces do a lot of quiet work — they set the tone before anyone reads a single word. Pair a distinctive heading face with a body face built for long, comfortable reading.'

function useGoogleFontsLink(families) {
  useEffect(() => {
    if (families.length === 0) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = buildFontsUrl(families)
    document.head.appendChild(link)
    return () => {
      document.head.removeChild(link)
    }
  }, [families.join('|')])
}

function FontPairingGenerator() {
  const { isPro } = useSubscription()
  const [pairIndex, setPairIndex] = useState(0)
  const [customHeading, setCustomHeading] = useState(FONT_LIST[0])
  const [customBody, setCustomBody] = useState(FONT_LIST[1])
  const [mode, setMode] = useState('curated')
  const [copied, setCopied] = useState(false)

  const curated = CURATED_PAIRINGS[pairIndex]
  const heading = mode === 'curated' ? curated.heading : customHeading
  const body = mode === 'curated' ? curated.body : customBody

  useGoogleFontsLink([heading, body])

  const handleNext = () => {
    setPairIndex((i) => (i + 1) % CURATED_PAIRINGS.length)
    setCopied(false)
  }

  const handleModeChange = (nextMode) => {
    if (nextMode === 'custom' && !isPro) return
    setMode(nextMode)
    setCopied(false)
  }

  const snippet = buildCssSnippet(heading, body)
  const handleCopy = async () => setCopied(await copyToClipboard(snippet))

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free={`Cycle through ${CURATED_PAIRINGS.length} curated heading/body pairings with a live preview.`}
        pro="Pick any heading font and any body font independently from a larger list."
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          {[
            { key: 'curated', label: 'Curated pairs' },
            { key: 'custom', label: 'Pick your own' },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => handleModeChange(option.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                mode === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {option.label} {option.key === 'custom' && !isPro && '🔒'}
            </button>
          ))}
        </div>

        {mode === 'curated' ? (
          <button
            type="button"
            onClick={handleNext}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Next pairing ({pairIndex + 1}/{CURATED_PAIRINGS.length})
          </button>
        ) : (
          <>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              Heading
              <select
                value={customHeading}
                onChange={(e) => setCustomHeading(e.target.value)}
                className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {FONT_LIST.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              Body
              <select
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {FONT_LIST.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>

      <div className="mb-6 rounded-lg border border-slate-200 p-6">
        {mode === 'curated' && <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-indigo-600">{curated.vibe}</p>}
        <h2 style={{ fontFamily: `'${heading}', sans-serif` }} className="mb-3 text-3xl font-bold text-slate-900">
          {SAMPLE_HEADING}
        </h2>
        <p style={{ fontFamily: `'${body}', sans-serif` }} className="text-base leading-relaxed text-slate-600">
          {SAMPLE_BODY}
        </p>
        <p className="mt-4 text-sm text-slate-400">
          Heading: {heading} &middot; Body: {body}
        </p>
      </div>

      <pre className="overflow-x-auto rounded-lg bg-slate-100 px-4 py-3 font-mono text-xs text-slate-800">{snippet}</pre>
      <button
        type="button"
        onClick={handleCopy}
        className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
      >
        {copied ? 'Copied!' : 'Copy CSS'}
      </button>
    </div>
  )
}

export default FontPairingGenerator
