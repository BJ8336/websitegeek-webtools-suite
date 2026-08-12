import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard } from '../../utils/downloadFile'

const tool = getToolBySlug('yaml-json-converter')

const MODES = [
  { key: 'format-yaml', label: 'Format YAML' },
  { key: 'yaml-to-json', label: 'YAML → JSON' },
  { key: 'json-to-yaml', label: 'JSON → YAML' },
]

function YamlJsonConverter() {
  const [mode, setMode] = useState('format-yaml')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleConvert = async () => {
    setCopied(false)
    try {
      const yaml = await import('js-yaml')
      if (mode === 'format-yaml') {
        setOutput(yaml.dump(yaml.load(input)))
      } else if (mode === 'yaml-to-json') {
        setOutput(JSON.stringify(yaml.load(input), null, 2))
      } else {
        setOutput(yaml.dump(JSON.parse(input)))
      }
      setError('')
    } catch (err) {
      setOutput('')
      setError(err.message)
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  const inputLabel = mode === 'json-to-yaml' ? 'JSON input' : 'YAML input'
  const outputLabel = mode === 'yaml-to-json' ? 'JSON output' : 'YAML output'

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex gap-2">
        {MODES.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => {
              setMode(option.key)
              setOutput('')
              setError('')
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === option.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea label={inputLabel} value={input} onChange={setInput} rows={16} />
          <button
            type="button"
            onClick={handleConvert}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Convert
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label={outputLabel} value={output} readOnly rows={16} />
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

export default YamlJsonConverter
