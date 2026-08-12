import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('sql-formatter')

const FREE_DIALECTS = [
  { key: 'sql', label: 'Standard SQL' },
  { key: 'mysql', label: 'MySQL' },
  { key: 'postgresql', label: 'PostgreSQL' },
  { key: 'sqlite', label: 'SQLite' },
]

const PRO_DIALECTS = [
  { key: 'mariadb', label: 'MariaDB' },
  { key: 'transactsql', label: 'SQL Server (T-SQL)' },
  { key: 'plsql', label: 'Oracle (PL/SQL)' },
  { key: 'bigquery', label: 'BigQuery' },
  { key: 'snowflake', label: 'Snowflake' },
]

const KEYWORD_CASES = [
  { key: 'upper', label: 'UPPERCASE' },
  { key: 'lower', label: 'lowercase' },
  { key: 'preserve', label: 'Preserve' },
]

const SAMPLE = `SELECT o.id, c.name, SUM(oi.quantity * oi.price) AS total FROM orders o JOIN customers c ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id WHERE o.status = 'completed' AND o.created_at >= '2024-01-01' GROUP BY o.id, c.name HAVING SUM(oi.quantity * oi.price) > 100 ORDER BY total DESC LIMIT 20;`

function SqlFormatter() {
  const [dialect, setDialect] = useState('sql')
  const [keywordCase, setKeywordCase] = useState('upper')
  const [tabWidth, setTabWidth] = useState(2)
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  const handleDialectChange = (next) => {
    const isProDialect = PRO_DIALECTS.some((d) => d.key === next)
    if (isProDialect && !isPro) {
      openUpgradeModal()
      return
    }
    setDialect(next)
  }

  const handleFormat = async () => {
    setCopied(false)
    try {
      const { format } = await import('sql-formatter')
      setOutput(format(input, { language: dialect, keywordCase, tabWidth }))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not format that SQL.')
    }
  }

  const handleCopy = async () => {
    setCopied(await copyToClipboard(output))
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free={`${FREE_DIALECTS.length} common dialects (${FREE_DIALECTS.map((d) => d.label).join(', ')}).`}
        pro={`All 9 dialects, adding ${PRO_DIALECTS.map((d) => d.label).join(', ')}.`}
      />

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Dialect
          <select
            value={dialect}
            onChange={(e) => handleDialectChange(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {FREE_DIALECTS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label}
              </option>
            ))}
            {PRO_DIALECTS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label}
                {!isPro ? ' 🔒' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Keyword case
          <select
            value={keywordCase}
            onChange={(e) => setKeywordCase(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {KEYWORD_CASES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Indent
          <select
            value={tabWidth}
            onChange={(e) => setTabWidth(Number(e.target.value))}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => setInput(SAMPLE)}
          className="text-sm font-medium text-indigo-600 underline hover:text-indigo-700"
        >
          Load sample
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label="SQL input" value={input} onChange={setInput} rows={18} placeholder="Paste your SQL query here" />
          <button
            type="button"
            onClick={handleFormat}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Format SQL
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Formatted output" value={output} readOnly rows={18} placeholder="Formatted SQL will appear here" />
          {output && (
            <button
              type="button"
              onClick={handleCopy}
              className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy to clipboard'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default SqlFormatter
