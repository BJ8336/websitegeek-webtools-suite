import { useEffect, useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('markdown-to-html')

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

  return (
    <div>
      <ToolHeader tool={tool} />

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
            {view === 'html' && html && (
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                {copied ? 'Copied!' : 'Copy HTML'}
              </button>
            )}
          </div>

          {view === 'preview' ? (
            <iframe
              title="Markdown preview"
              srcDoc={html ? `<style>body{font-family:system-ui,sans-serif;padding:12px;line-height:1.6;color:#1e293b}</style>${html}` : ''}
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
