import { useMemo, useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('utm-builder')

const FIELDS = [
  { key: 'utm_source', label: 'Campaign source', placeholder: 'google, newsletter, facebook', required: true },
  { key: 'utm_medium', label: 'Campaign medium', placeholder: 'cpc, email, social', required: true },
  { key: 'utm_campaign', label: 'Campaign name', placeholder: 'summer_sale', required: true },
  { key: 'utm_term', label: 'Campaign term', placeholder: 'running+shoes (optional)', required: false },
  { key: 'utm_content', label: 'Campaign content', placeholder: 'logolink or textlink (optional)', required: false },
]

function buildUtmUrl(baseUrl, params) {
  const url = new URL(baseUrl)
  for (const [key, value] of Object.entries(params)) {
    if (value.trim()) url.searchParams.set(key, value.trim())
  }
  return url.toString()
}

function UtmBuilder() {
  const [baseUrl, setBaseUrl] = useState('')
  const [params, setParams] = useState({ utm_source: '', utm_medium: '', utm_campaign: '', utm_term: '', utm_content: '' })
  const [copied, setCopied] = useState(false)

  const setParam = (key, value) => {
    setParams((prev) => ({ ...prev, [key]: value }))
    setCopied(false)
  }

  const { result, error } = useMemo(() => {
    if (!baseUrl.trim()) return { result: '', error: '' }
    try {
      return { result: buildUtmUrl(baseUrl.trim(), params), error: '' }
    } catch {
      return { result: '', error: 'Enter a valid URL, including https://' }
    }
  }, [baseUrl, params])

  const handleCopy = async () => {
    setCopied(await copyToClipboard(result))
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Website URL</span>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com/landing-page"
              spellCheck={false}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </label>

          {FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </span>
              <input
                type="text"
                value={params[field.key]}
                onChange={(e) => setParam(field.key, e.target.value)}
                placeholder={field.placeholder}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </label>
          ))}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Generated URL</span>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="break-all font-mono text-sm text-slate-800">
              {result || <span className="text-slate-400">Fill in the URL and campaign fields above</span>}
            </p>
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          {result && (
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

export default UtmBuilder
