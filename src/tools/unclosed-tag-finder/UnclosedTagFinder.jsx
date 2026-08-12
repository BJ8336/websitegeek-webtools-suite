import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { findUnclosedTags, fixUnclosedTags, issuesToCsv } from '../../lib/unclosedTags'
import { downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('unclosed-tag-finder')

const SAMPLE = `<div class="card">
  <h2>Title
  <p>Some text with a <span>note</p>
</div>
<img src="x.png">
<footer>
  <p>Missing close`

const TYPE_LABELS = {
  unclosed: 'Never closed',
  'stray-close': 'Closing tag with no matching open',
}

function UnclosedTagFinder() {
  const [input, setInput] = useState('')
  const [issues, setIssues] = useState(null)
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  const handleCheck = () => {
    setIssues(findUnclosedTags(input))
  }

  const handleDownloadFixed = () => {
    if (!isPro) return openUpgradeModal()
    downloadBlob('fixed.html', fixUnclosedTags(input), 'text/html')
  }

  const handleExportReport = () => {
    if (!isPro) return openUpgradeModal()
    downloadBlob('unclosed-tags-report.csv', issuesToCsv(issues), 'text/csv')
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free="Full detection — every unclosed and stray-closing tag, with line numbers, no size limit."
        pro="Auto-fix and download the corrected HTML, plus export the full issue list as a CSV report."
      />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">HTML</span>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={14}
          placeholder="Paste your HTML here"
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </label>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleCheck}
          disabled={!input.trim()}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Check tags
        </button>
        <button
          type="button"
          onClick={() => setInput(SAMPLE)}
          className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Load sample with issues
        </button>
      </div>

      {issues && (
        <div className="mt-6">
          {issues.length === 0 ? (
            <div className="max-w-md rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <p className="font-semibold">✓ Every tag closes properly.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Line</th>
                      <th className="px-3 py-2">Tag</th>
                      <th className="px-3 py-2">Issue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {issues.map((issue, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 font-mono text-xs text-slate-600">{issue.line}</td>
                        <td className="px-3 py-2 font-mono text-xs text-slate-800">&lt;{issue.tag}&gt;</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              issue.type === 'unclosed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {TYPE_LABELS[issue.type]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadFixed}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Download corrected HTML {!isPro && '🔒'}
                </button>
                <button
                  type="button"
                  onClick={handleExportReport}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Export report (.csv) {!isPro && '🔒'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default UnclosedTagFinder
