import { useState } from 'react'
import ToolHeader from '../../components/ToolHeader'
import FreeProNote from '../../components/FreeProNote'
import { getToolBySlug } from '../../data/toolsConfig'
import { SCHEMES, generateScheme, extractDominantColors } from '../../lib/colorPalette'
import { copyToClipboard } from '../../utils/downloadFile'
import { useSubscription } from '../../context/SubscriptionContext'
import { useUpgradeModal } from '../../context/UpgradeModalContext'

const tool = getToolBySlug('color-palette-generator')

function Swatch({ hex }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        setCopied(await copyToClipboard(hex))
        setTimeout(() => setCopied(false), 1200)
      }}
      className="group flex flex-col items-stretch overflow-hidden rounded-lg border border-slate-200"
    >
      <div className="h-20 w-full" style={{ backgroundColor: hex }} />
      <span className="bg-white p-2 text-center font-mono text-xs text-slate-700 group-hover:bg-slate-50">
        {copied ? 'Copied!' : hex}
      </span>
    </button>
  )
}

function ColorPaletteGenerator() {
  const [baseColor, setBaseColor] = useState('#6366f1')
  const [scheme, setScheme] = useState('analogous')
  const [imageColors, setImageColors] = useState(null)
  const [imageError, setImageError] = useState('')
  const { isPro } = useSubscription()
  const { openUpgradeModal } = useUpgradeModal()

  const palette = generateScheme(baseColor, scheme)

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageError('')
    try {
      const bitmap = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 200 / Math.max(bitmap.width, bitmap.height))
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const ctx = canvas.getContext('2d')
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      setImageColors(extractDominantColors(imageData, 6))
    } catch (err) {
      setImageError(err?.message || 'Could not read that image.')
    }
  }

  return (
    <div>
      <ToolHeader tool={tool} />

      <FreeProNote
        free="Generate a color scheme (complementary, analogous, triadic, split-complementary, monochromatic) from any base color."
        pro="Extract the dominant colors directly from an uploaded image."
      />

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Base color
          <input
            type="color"
            value={baseColor}
            onChange={(e) => setBaseColor(e.target.value)}
            className="h-10 w-16 cursor-pointer rounded border border-slate-300"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Scheme
          <select
            value={scheme}
            onChange={(e) => setScheme(e.target.value)}
            className="rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {SCHEMES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {palette.map((hex, i) => (
          <Swatch key={i} hex={hex} />
        ))}
      </div>

      <div className="border-t border-slate-200 pt-6">
        <p className="mb-3 text-sm font-medium text-slate-700">Extract from an image</p>
        {isPro ? (
          <div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full max-w-md rounded-lg border border-slate-300 p-2.5 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
            />
            {imageError && <p className="mt-2 text-sm text-red-600">{imageError}</p>}
            {imageColors && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                {imageColors.map((hex, i) => (
                  <Swatch key={i} hex={hex} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={openUpgradeModal}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            🔒 Upgrade to Pro to extract colors from an image
          </button>
        )}
      </div>
    </div>
  )
}

export default ColorPaletteGenerator
