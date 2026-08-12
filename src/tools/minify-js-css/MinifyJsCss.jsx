import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import CodeArea from '../../components/CodeArea'
import { getToolBySlug } from '../../data/toolsConfig'
import { copyToClipboard, formatBytes } from '../../utils/downloadFile'

const tool = getToolBySlug('minify-js-css')

async function minifyJs(code, obfuscate) {
  if (obfuscate) {
    const { default: JavaScriptObfuscator } = await import('javascript-obfuscator')
    return JavaScriptObfuscator.obfuscate(code, {
      compact: true,
      controlFlowFlattening: false,
    }).getObfuscatedCode()
  }
  const { minify } = await import('terser')
  const result = await minify(code)
  if (!result.code) throw new Error('Terser produced no output — is this valid JavaScript?')
  return result.code
}

async function minifyCss(code) {
  // csso, not clean-css — clean-css's full package touches Node globals
  // (`process`, `fs`) even for a plain in-memory minify call, which breaks
  // at runtime in a browser bundle despite building without error. csso is
  // built for browser use (it's what svgo itself minifies CSS with).
  const { minify } = await import('csso')
  const result = minify(code)
  return result.css
}

function MinifyJsCss() {
  const [language, setLanguage] = useState('javascript')
  const [obfuscate, setObfuscate] = useState(false)
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleMinify = async () => {
    setCopied(false)
    try {
      const result = language === 'javascript' ? await minifyJs(input, obfuscate) : await minifyCss(input)
      setOutput(result)
      setError('')
    } catch (err) {
      setOutput('')
      setError(err?.message || 'Could not minify that code.')
    }
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(output)
    setCopied(ok)
  }

  const savings =
    output && input.trim() ? Math.round((1 - output.length / input.trim().length) * 100) : null

  return (
    <div>
      <ToolHeader tool={tool} />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          {['javascript', 'css'].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setLanguage(lang)
                setOutput('')
                setError('')
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                language === lang ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lang === 'javascript' ? 'JavaScript' : 'CSS'}
            </button>
          ))}
        </div>

        {language === 'javascript' && (
          <label className="flex items-center gap-1.5 text-sm text-slate-700">
            <input type="checkbox" checked={obfuscate} onChange={(e) => setObfuscate(e.target.checked)} className="accent-indigo-600" />
            Obfuscate (rename variables, flatten strings)
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <CodeArea
            label={language === 'javascript' ? 'JavaScript input' : 'CSS input'}
            value={input}
            onChange={setInput}
            rows={16}
            placeholder="Paste your source code here"
          />
          <button
            type="button"
            onClick={handleMinify}
            disabled={!input.trim()}
            className="mt-4 rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {obfuscate && language === 'javascript' ? 'Minify & Obfuscate' : 'Minify'}
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <CodeArea label="Minified output" value={output} readOnly rows={16} placeholder="Minified code will appear here" />
          {output && (
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                {copied ? 'Copied!' : 'Copy to clipboard'}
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

export default MinifyJsCss
