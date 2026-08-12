import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { FREE_SIZES, PRO_EXTRA_SIZES, ICO_SIZES, resizeToPng, buildIco, buildManifest, buildHtmlSnippet } from '../../lib/favicon'
import { downloadBlob } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'

const tool = getToolBySlug('favicon-generator')

const SIZE_LABELS = {
  16: 'favicon-16x16.png',
  32: 'favicon-32x32.png',
  48: 'favicon-48x48.png',
  96: 'favicon-96x96.png',
  144: 'favicon-144x144.png',
  152: 'apple-touch-icon-152x152.png',
  180: 'apple-touch-icon.png',
  192: 'android-chrome-192x192.png',
  256: 'favicon-256x256.png',
  512: 'android-chrome-512x512.png',
}

function FaviconGenerator() {
  const [fileName, setFileName] = useState('')
  const [bitmap, setBitmap] = useState(null)
  const [previews, setPreviews] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { isPro } = useSubscription()

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    setPreviews(null)
    try {
      const bmp = await createImageBitmap(file)
      setBitmap(bmp)
      setFileName(file.name)

      const sizesToPreview = isPro ? [...FREE_SIZES, ...PRO_EXTRA_SIZES] : FREE_SIZES
      const results = await Promise.all(
        sizesToPreview.map(async (size) => {
          const blob = await resizeToPng(bmp, size)
          return { size, blob, url: URL.createObjectURL(blob) }
        })
      )
      setPreviews((prev) => {
        if (prev) prev.forEach((p) => URL.revokeObjectURL(p.url))
        return results
      })
    } catch (err) {
      setError(err?.message || 'Could not read that image.')
    }
  }

  const handleDownloadOne = (size, blob) => {
    downloadBlob(SIZE_LABELS[size] || `favicon-${size}x${size}.png`, blob, 'image/png')
  }

  const handleDownloadZip = async () => {
    if (!bitmap) return
    setBusy(true)
    setError('')
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()

      for (const { size, blob } of previews) {
        zip.file(SIZE_LABELS[size] || `favicon-${size}x${size}.png`, blob)
      }

      const icoImages = await Promise.all(ICO_SIZES.map(async (size) => ({ size, blob: await resizeToPng(bitmap, size) })))
      zip.file('favicon.ico', await buildIco(icoImages))
      zip.file('site.webmanifest', buildManifest(fileName.replace(/\.[^.]+$/, '')))
      zip.file('README.txt', `Add this to your <head>:\n\n${buildHtmlSnippet(true)}\n`)

      const zipBlob = await zip.generateAsync({ type: 'blob' })
      downloadBlob('favicon-package.zip', zipBlob, 'application/zip')
    } catch (err) {
      setError(err?.message || 'Could not build the favicon package.')
    }
    setBusy(false)
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free={`Generate ${FREE_SIZES.length} common sizes (${FREE_SIZES.join(', ')}px) and download each PNG individually.`}
        pro="The full size set, a real favicon.ico, site.webmanifest, and everything bundled into one .zip download."
      />

      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="block w-full max-w-md rounded-lg border border-slate-300 p-2.5 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
      />
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {previews && (
        <div className="mt-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {previews.map(({ size, blob, url }) => (
              <div key={size} className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 p-3">
                <img src={url} alt={`${size}x${size} preview`} width={Math.min(size, 64)} height={Math.min(size, 64)} className="rounded" style={{ imageRendering: size <= 32 ? 'pixelated' : 'auto' }} />
                <span className="text-xs text-slate-500">{size}×{size}</span>
                <button
                  type="button"
                  onClick={() => handleDownloadOne(size, blob)}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Download
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6">
            {isPro ? (
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={busy}
                className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {busy ? 'Building package…' : 'Download full package (.zip)'}
              </button>
            ) : (
              <p className="text-sm text-slate-500">Upgrade to Pro for the full size set, favicon.ico, and a one-click .zip download.</p>
            )}
          </div>

          <div className="mt-6">
            <p className="mb-1.5 text-sm font-medium text-slate-700">Add to your &lt;head&gt;</p>
            <pre className="overflow-x-auto rounded-lg bg-slate-100 px-4 py-3 font-mono text-xs text-slate-800">
              {buildHtmlSnippet(isPro)}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}

export default FaviconGenerator
