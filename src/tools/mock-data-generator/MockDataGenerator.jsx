import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard, downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'

const tool = getToolBySlug('mock-data-generator')
const FREE_MAX_COUNT = 10
const PRO_MAX_COUNT = 1000

const FIELDS = [
  { key: 'name', label: 'Name', pro: false },
  { key: 'email', label: 'Email', pro: false },
  { key: 'phone', label: 'Phone', pro: false },
  { key: 'company', label: 'Company', pro: false },
  { key: 'jobTitle', label: 'Job title', pro: true },
  { key: 'address', label: 'Street address', pro: true },
  { key: 'city', label: 'City', pro: true },
]

async function generateRecord(faker, fieldKeys) {
  const record = {}
  for (const key of fieldKeys) {
    if (key === 'name') record.name = faker.person.fullName()
    if (key === 'email') record.email = faker.internet.email()
    if (key === 'phone') record.phone = faker.phone.number()
    if (key === 'company') record.company = faker.company.name()
    if (key === 'jobTitle') record.jobTitle = faker.person.jobTitle()
    if (key === 'address') record.address = faker.location.streetAddress()
    if (key === 'city') record.city = faker.location.city()
  }
  return record
}

function toCsv(records, fieldKeys) {
  const escape = (value) => {
    const str = String(value ?? '')
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const header = fieldKeys.join(',')
  const rows = records.map((record) => fieldKeys.map((key) => escape(record[key])).join(','))
  return [header, ...rows].join('\n')
}

function MockDataGenerator() {
  const { isPro } = useSubscription()
  const [selectedFields, setSelectedFields] = useState(['name', 'email'])
  const [count, setCount] = useState(5)
  const [format, setFormat] = useState('json')
  const [records, setRecords] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const maxCount = isPro ? PRO_MAX_COUNT : FREE_MAX_COUNT

  const toggleField = (key, pro) => {
    if (pro && !isPro) return
    setSelectedFields((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  const handleGenerate = async () => {
    setCopied(false)
    try {
      const { faker } = await import('@faker-js/faker')
      const n = Math.min(Math.max(1, count), maxCount)
      const results = []
      for (let i = 0; i < n; i++) results.push(await generateRecord(faker, selectedFields))
      setRecords(results)
      setError('')
    } catch (err) {
      setRecords(null)
      setError(err?.message || 'Could not generate mock data.')
    }
  }

  const output = records
    ? format === 'json'
      ? JSON.stringify(records, null, 2)
      : toCsv(records, selectedFields)
    : ''

  const handleCopy = async () => {
    setCopied(await copyToClipboard(output))
  }

  const handleDownload = () => {
    downloadBlob(format === 'json' ? 'mock-data.json' : 'mock-data.csv', output, format === 'json' ? 'application/json' : 'text/csv')
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free={`Name, Email, Phone, and Company fields, up to ${FREE_MAX_COUNT} rows, as JSON.`}
        pro={`Adds Job title, Street address, and City fields, up to ${PRO_MAX_COUNT} rows, plus CSV export and download.`}
      />

      <div className="mb-4 flex flex-wrap gap-3">
        {FIELDS.map((field) => (
          <label
            key={field.key}
            className={`flex items-center gap-1.5 text-sm ${field.pro && !isPro ? 'text-slate-400' : 'text-slate-700'}`}
          >
            <input
              type="checkbox"
              checked={selectedFields.includes(field.key)}
              onChange={() => toggleField(field.key, field.pro)}
              disabled={field.pro && !isPro}
              className="accent-indigo-600"
            />
            {field.label} {field.pro && !isPro && '🔒'}
          </label>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-4">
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

        <div className="flex flex-col gap-1.5 text-sm text-slate-700">
          Format
          <div className="flex gap-2">
            {[
              { key: 'json', label: 'JSON', pro: false },
              { key: 'csv', label: 'CSV', pro: true },
            ].map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => (option.pro && !isPro ? null : setFormat(option.key))}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  format === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {option.label} {option.pro && !isPro && '🔒'}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={selectedFields.length === 0}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Generate
        </button>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      {records && (
        <div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
            {output}
          </pre>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copied ? 'Copied!' : 'Copy to clipboard'}
            </button>
            {isPro && (
              <button
                type="button"
                onClick={handleDownload}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Download {format === 'json' ? '.json' : '.csv'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MockDataGenerator
