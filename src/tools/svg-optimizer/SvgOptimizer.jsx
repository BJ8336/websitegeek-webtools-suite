import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard, formatBytes } from '../../utils/downloadFile'
import { downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'

const tool = getToolBySlug('svg-optimizer')

function SvgOptimizer() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [multipass, setMultipass] = useState(true)
  const [precision, setPrecision] = useState(3)
  const [removeViewBox, setRemoveViewBox] = useState(false)
  const { isPro } = useSubscription()

  const handleOptimize = async () => {
    setCopied(false)
    try {
      const { optimize } = await import('svgo/browser')
      const result = optimize(input, {
        multipass: isPro ? multipass : true,
        floatPrecision: isPro ? precision : 3,
        plugins: [
          {
            name: 'preset-default',
            params: { overrides: { removeViewBox: isPro ? removeViewBox : false } },
          },
        ],
      })
      setOutput(result.data)
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not optimize that SVG — is it valid?')
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  const handleDownload = () => downloadBlob('optimized.svg', output, 'image/svg+xml')

  const savings =
    output && input.trim() ? Math.round((1 - output.length / input.trim().length) * 100) : null

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free="Optimize any SVG with SVGO's standard preset — strips editor metadata, comments, and redundant precision."
        pro="Fine-tune the optimization: toggle multipass, set coordinate precision, and choose whether to strip the viewBox attribute."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="SVG input" value={input} onChange={setInput} rows={16} placeholder="Paste your SVG markup here" />

          {isPro && (
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-700">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={multipass} onChange={(e) => setMultipass(e.target.checked)} className="accent-indigo-600" />
                Multipass
              </label>
              <label className="flex items-center gap-1.5">
                Precision
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={precision}
                  onChange={(e) => setPrecision(Number(e.target.value))}
                  className="w-16 rounded-lg border border-slate-300 p-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={removeViewBox} onChange={(e) => setRemoveViewBox(e.target.checked)} className="accent-indigo-600" />
                Strip viewBox
              </label>
            </div>
          )}

          <button
            type="button"
            onClick={handleOptimize}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Optimize SVG
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Optimized output" value={output} readOnly rows={16} placeholder="Optimized SVG will appear here" />
          {output && (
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
                onClick={handleDownload}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Download .svg
              </button>
              {savings !== null && (
                <span className="text-xs text-slate-500">
                  {formatBytes(input.trim().length)} → {formatBytes(output.length)}
                  {savings > 0 ? ` (${savings}% smaller)` : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SvgOptimizer
