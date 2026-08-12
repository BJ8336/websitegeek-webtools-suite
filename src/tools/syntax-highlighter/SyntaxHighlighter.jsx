import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { THEMES, LANGUAGES, DEMO_SNIPPET } from '../../lib/highlightThemes'
import { copyToClipboard, downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('syntax-highlighter')
const FREE_THEME_KEYS = ['github', 'atom-one-dark']

function buildEmbeddedHtml(highlightedHtml, css) {
  return `<!doctype html>\n<html>\n<head>\n<meta charset="UTF-8">\n<style>\n${css}\n</style>\n</head>\n<body>\n<pre><code class="hljs">${highlightedHtml}</code></pre>\n</body>\n</html>\n`
}

function SyntaxHighlighter() {
  const [input, setInput] = useState(DEMO_SNIPPET)
  const [language, setLanguage] = useState('javascript')
  const [themeKey, setThemeKey] = useState('github')
  const [outputMode, setOutputMode] = useState('embed')
  const [highlightedHtml, setHighlightedHtml] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  const availableThemes = isPro ? THEMES : THEMES.filter((t) => FREE_THEME_KEYS.includes(t.key))
  const activeTheme = availableThemes.find((t) => t.key === themeKey) || availableThemes[0]

  const handleHighlight = async () => {
    setCopied(false)
    try {
      const { default: hljs } = await import('highlight.js')
      const result =
        language === 'auto' ? hljs.highlightAuto(input) : hljs.highlight(input, { language })
      setHighlightedHtml(result.value)
      setError('')
    } catch (err) {
      setHighlightedHtml('')
      setError(err?.message || 'Could not highlight that code.')
    }
  }

  const finalOutput =
    highlightedHtml && outputMode === 'embed'
      ? buildEmbeddedHtml(highlightedHtml, activeTheme.css)
      : highlightedHtml
        ? `<pre><code class="hljs">${highlightedHtml}</code></pre>`
        : ''

  const handleCopy = async () => {
    const ok = await copyToClipboard(finalOutput)
    setCopied(ok)
  }

  const handleDownloadHtml = () => downloadBlob('highlighted.html', finalOutput, 'text/html')
  const handleDownloadCss = () => downloadBlob(`${activeTheme.key}.css`, activeTheme.css, 'text/css')

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free={`Highlight code in any language, embed the theme CSS directly in the HTML — 2 themes included (${FREE_THEME_KEYS.join(' and ')}).`}
        pro="All 6 themes, plus a separate downloadable CSS file instead of embedding it in the HTML."
      />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          Language
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.key} value={lang.key}>
                {lang.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          Theme
          <select
            value={activeTheme.key}
            onChange={(e) => setThemeKey(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {availableThemes.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => setInput(DEMO_SNIPPET)}
          className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Load demo snippet
        </button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOutputMode('embed')}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            outputMode === 'embed' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Embed CSS in HTML
        </button>
        <button
          type="button"
          onClick={() => (isPro ? setOutputMode('separate') : openUpgradeModal())}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            outputMode === 'separate' && isPro ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Separate CSS file {!isPro && '🔒'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="Code input" value={input} onChange={setInput} rows={16} />
          <button
            type="button"
            onClick={handleHighlight}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Highlight
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Generated HTML" value={finalOutput} readOnly rows={16} placeholder="Highlighted HTML will appear here" />
          {finalOutput && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                {copied ? 'Copied!' : 'Copy to clipboard'}
              </button>
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Download .html
              </button>
              {outputMode === 'separate' && isPro && (
                <button
                  type="button"
                  onClick={handleDownloadCss}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Download {activeTheme.key}.css
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SyntaxHighlighter
