import { useEffect, useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard, downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('markdown-to-html')

const PREVIEW_STYLE = 'body{font-family:system-ui,sans-serif;padding:12px;line-height:1.6;color:#1e293b}'

function buildStandaloneHtml(bodyHtml) {
  return `<!doctype html>\n<html>\n<head>\n<meta charset="UTF-8">\n<style>\n${PREVIEW_STYLE}\n</style>\n</head>\n<body>\n${bodyHtml}\n</body>\n</html>\n`
}

const SAMPLE = `# Hello world

This is **bold**, this is *italic*, and this is \`inline code\`.

- First item
- Second item
- Third item

> A blockquote for emphasis.

[A link](https://example.com)
`

function MarkdownToHtml() {
  const [markedFn, setMarkedFn] = useState(null)
  const [input, setInput] = useState('')
  const [view, setView] = useState('preview')
  const [copied, setCopied] = useState(false)
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  useEffect(() => {
    let cancelled = false
    import('marked').then(({ marked }) => {
      if (!cancelled) setMarkedFn(() => marked)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const html = useMemo(() => {
    if (!markedFn || !input.trim()) return ''
    try {
      return markedFn.parse(input)
    } catch {
      return ''
    }
  }, [markedFn, input])

  const handleCopy = async () => {
    setCopied(await copyToClipboard(html))
  }

  const handleDownload = () => {
    if (!isPro) return openUpgradeModal()
    downloadBlob('converted.html', buildStandaloneHtml(html), 'text/html')
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free="Live preview and HTML source, unlimited, exactly as you'd expect."
        pro="Download a self-contained, styled .html file in one click."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="Markdown" value={input} onChange={setInput} rows={18} placeholder="Type or paste Markdown here" />
          <button
            type="button"
            onClick={() => setInput(SAMPLE)}
            className="mt-3 text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
          >
            Load sample
          </button>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex gap-2">
              {[
                { key: 'preview', label: 'Preview' },
                { key: 'html', label: 'HTML source' },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setView(option.key)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    view === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {html && (
              <div className="flex items-center gap-3">
                {view === 'html' && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {copied ? 'Copied!' : 'Copy HTML'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Download .html {!isPro && '🔒'}
                </button>
              </div>
            )}
          </div>

          {view === 'preview' ? (
            <iframe
              title="Markdown preview"
              srcDoc={html ? `<style>${PREVIEW_STYLE}</style>${html}` : ''}
              sandbox=""
              className="h-[27rem] w-full rounded-lg border border-slate-300 bg-white"
            />
          ) : (
            <CodeArea value={html} readOnly rows={18} placeholder="HTML output will appear here" />
          )}
        </div>
      </div>
    </div>
  )
}

export default MarkdownToHtml
