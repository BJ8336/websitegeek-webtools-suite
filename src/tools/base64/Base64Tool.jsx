import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { encodeTextToBase64, decodeBase64ToText, base64ToBytes, bytesToBase64 } from '../../lib/base64'
import { copyToClipboard, downloadBlob } from '../../utils/downloadFile'

const tool = getToolBySlug('base64')

function Base64Tool() {
  const [mode, setMode] = useState('encode')
  const [sourceType, setSourceType] = useState('text')
  const [input, setInput] = useState('')
  const [fileName, setFileName] = useState('')
  const [output, setOutput] = useState('')
  const [decodedBytes, setDecodedBytes] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const reset = () => {
    setOutput('')
    setDecodedBytes(null)
    setError('')
    setCopied(false)
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    reset()
    setFileName(file.name)
    try {
      const buffer = await file.arrayBuffer()
      setInput(bytesToBase64(new Uint8Array(buffer)))
    } catch (err) {
      setError(err?.message || 'Could not read that file.')
    }
  }

  const handleRun = () => {
    reset()
    try {
      if (mode === 'encode') {
        setOutput(sourceType === 'file' ? input : encodeTextToBase64(input))
      } else {
        setDecodedBytes(base64ToBytes(input))
        setOutput(decodeBase64ToText(input))
      }
    } catch (err) {
      setError(err?.message || 'That input is not valid Base64.')
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  const handleDownloadDecoded = () => {
    if (decodedBytes) downloadBlob('decoded.bin', decodedBytes)
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          {['encode', 'decode'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMode(key)
                setInput('')
                setFileName('')
                reset()
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                mode === key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        {mode === 'encode' && (
          <div className="flex gap-2">
            {[
              { key: 'text', label: 'Text' },
              { key: 'file', label: 'File' },
            ].map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => {
                  setSourceType(option.key)
                  setInput('')
                  setFileName('')
                  reset()
                }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  sourceType === option.key ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          {mode === 'encode' && sourceType === 'file' ? (
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">File to encode</span>
              <input
                type="file"
                onChange={handleFileChange}
                className="block w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
              />
              {fileName && <p className="mt-2 text-xs text-slate-500">{fileName} loaded — Base64 output will appear below.</p>}
            </div>
          ) : (
            <CodeArea
              label={mode === 'encode' ? 'Text to encode' : 'Base64 to decode'}
              value={input}
              onChange={setInput}
              rows={14}
              placeholder={mode === 'encode' ? 'Paste text here' : 'Paste Base64 here'}
            />
          )}

          <button
            type="button"
            onClick={handleRun}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {mode === 'encode' ? 'Encode' : 'Decode'}
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea
            label={mode === 'encode' ? 'Base64 output' : 'Decoded text'}
            value={output}
            readOnly
            rows={14}
            placeholder="Output will appear here"
          />
          {output && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                {copied ? 'Copied!' : 'Copy to clipboard'}
              </button>
              {mode === 'decode' && decodedBytes && (
                <button
                  type="button"
                  onClick={handleDownloadDecoded}
                  className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Download decoded bytes
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Base64Tool
