import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'

const tool = getToolBySlug('json-validator')

// V8 (Chrome/Edge/Node) JSON.parse errors include a character offset like
// "...in JSON at position 45" — convert that to a 1-indexed line/column so
// the error points at an actual spot in the textarea, not just a raw offset.
function positionToLineColumn(text, position) {
  const upToError = text.slice(0, position)
  const lines = upToError.split('\n')
  const line = lines.length
  const column = lines[lines.length - 1].length + 1
  return { line, column }
}

function JsonValidator() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)

  const handleValidate = () => {
    try {
      JSON.parse(input)
      setResult({ valid: true })
    } catch (err) {
      const match = err.message.match(/position\s+(\d+)/i)
      if (match) {
        const position = Number(match[1])
        const { line, column } = positionToLineColumn(input, position)
        setResult({ valid: false, message: err.message, line, column })
      } else {
        setResult({ valid: false, message: err.message })
      }
    }
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <CodeArea label="JSON to validate" value={input} onChange={setInput} placeholder='{"example": "paste your JSON here"}' rows={16} />

      <button
        type="button"
        onClick={handleValidate}
        disabled={!input.trim()}
        className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        Validate JSON
      </button>

      {result?.valid && (
        <div className="mt-4 max-w-md rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <p className="font-semibold">✓ Valid JSON</p>
        </div>
      )}

      {result && !result.valid && (
        <div className="mt-4 max-w-md rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">
            ✗ Invalid JSON{result.line ? ` — line ${result.line}, column ${result.column}` : ''}
          </p>
          <p className="mt-1 text-red-700">{result.message}</p>
        </div>
      )}
    </div>
  )
}

export default JsonValidator
