import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { uuidV4, uuidV5, isValidUuid, WELL_KNOWN_NAMESPACES } from '../../lib/uuid'
import { copyToClipboard, downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('uuid-generator')
const FREE_MAX_COUNT = 10
const PRO_MAX_COUNT = 1000

function UuidGenerator() {
  const [version, setVersion] = useState('v4')
  const [count, setCount] = useState(5)
  const [namespaceKey, setNamespaceKey] = useState('URL')
  const [customNamespace, setCustomNamespace] = useState('')
  const [name, setName] = useState('')
  const [uuids, setUuids] = useState([])
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  const maxCount = isPro ? PRO_MAX_COUNT : FREE_MAX_COUNT

  const handleSelectVersion = (v) => {
    if (v === 'v5' && !isPro) {
      openUpgradeModal()
      return
    }
    setVersion(v)
    setUuids([])
    setError('')
  }

  const handleGenerateV4 = () => {
    setCopied(false)
    const n = Math.min(Math.max(1, count), maxCount)
    setUuids(Array.from({ length: n }, () => uuidV4()))
    setError('')
  }

  const handleGenerateV5 = async () => {
    setCopied(false)
    const namespace = namespaceKey === 'custom' ? customNamespace.trim() : WELL_KNOWN_NAMESPACES[namespaceKey]
    if (!isValidUuid(namespace)) {
      setError('Namespace must be a valid UUID.')
      return
    }
    if (!name.trim()) {
      setError('Enter a name to hash against the namespace.')
      return
    }
    try {
      setUuids([await uuidV5(namespace, name.trim())])
      setError('')
    } catch (err) {
      setError(err?.message || 'Could not generate a v5 UUID.')
    }
  }

  const handleCopyAll = async () => {
    setCopied(await copyToClipboard(uuids.join('\n')))
  }

  const handleDownload = () => downloadBlob('uuids.txt', uuids.join('\n'))

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free={`Generate v4 (random) UUIDs, up to ${FREE_MAX_COUNT} at a time, with copy.`}
        pro={`v5 namespaced UUIDs, bulk generation up to ${PRO_MAX_COUNT} at once, and download as .txt.`}
      />

      <div className="mb-4 flex gap-2">
        {[
          { key: 'v4', label: 'v4 (random)' },
          { key: 'v5', label: 'v5 (namespaced)' },
        ].map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => handleSelectVersion(option.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              version === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {option.label} {option.key === 'v5' && !isPro && '🔒'}
          </button>
        ))}
      </div>

      {version === 'v4' && (
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Count (max {maxCount})
            <input
              type="number"
              min={1}
              max={maxCount}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-28 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={handleGenerateV4}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            Generate
          </button>
        </div>
      )}

      {version === 'v5' && isPro && (
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Namespace
            <select
              value={namespaceKey}
              onChange={(e) => setNamespaceKey(e.target.value)}
              className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {Object.keys(WELL_KNOWN_NAMESPACES).map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
              <option value="custom">Custom UUID</option>
            </select>
          </label>
          {namespaceKey === 'custom' && (
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Custom namespace UUID
              <input
                type="text"
                value={customNamespace}
                onChange={(e) => setCustomNamespace(e.target.value)}
                placeholder="00000000-0000-0000-0000-000000000000"
                className="w-72 rounded-lg border border-slate-300 p-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
              />
            </label>
          )}
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="example.com"
              className="w-56 rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={handleGenerateV5}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            Generate
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {uuids.length > 0 && (
        <div className="mt-6">
          <div className="max-h-96 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
            {uuids.map((id, i) => (
              <div key={i} className="flex items-center justify-between gap-3 px-3 py-2">
                <code className="font-mono text-sm text-slate-800">{id}</code>
                <button
                  type="button"
                  onClick={() => copyToClipboard(id)}
                  className="shrink-0 rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyAll}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy all'}
            </button>
            {isPro && (
              <button
                type="button"
                onClick={handleDownload}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Download .txt
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default UuidGenerator
