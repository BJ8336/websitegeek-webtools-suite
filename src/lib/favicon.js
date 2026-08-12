export const FREE_SIZES = [16, 32, 180, 192]
export const PRO_EXTRA_SIZES = [48, 96, 144, 152, 256, 512]
export const ICO_SIZES = [16, 32, 48]

export async function resizeToPng(bitmap, size) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, size, size)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not generate a PNG at this size.')
  return blob
}

// Modern ICO files can embed PNG data directly per image entry (supported
// since Windows Vista) instead of the legacy uncompressed BMP/DIB format —
// far simpler to encode correctly, and every current browser/OS reads it.
export async function buildIco(images) {
  const headerSize = 6
  const entrySize = 16
  const dirSize = headerSize + entrySize * images.length
  const buffers = await Promise.all(images.map((img) => img.blob.arrayBuffer()))
  const totalSize = dirSize + buffers.reduce((sum, b) => sum + b.byteLength, 0)

  const out = new ArrayBuffer(totalSize)
  const view = new DataView(out)
  const bytes = new Uint8Array(out)

  view.setUint16(0, 0, true)
  view.setUint16(2, 1, true)
  view.setUint16(4, images.length, true)

  let offset = dirSize
  images.forEach((img, i) => {
    const entryOffset = headerSize + i * entrySize
    const dim = img.size >= 256 ? 0 : img.size
    view.setUint8(entryOffset, dim)
    view.setUint8(entryOffset + 1, dim)
    view.setUint8(entryOffset + 2, 0)
    view.setUint8(entryOffset + 3, 0)
    view.setUint16(entryOffset + 4, 1, true)
    view.setUint16(entryOffset + 6, 32, true)
    view.setUint32(entryOffset + 8, buffers[i].byteLength, true)
    view.setUint32(entryOffset + 12, offset, true)

    bytes.set(new Uint8Array(buffers[i]), offset)
    offset += buffers[i].byteLength
  })

  return new Blob([out], { type: 'image/x-icon' })
}

export function buildManifest(appName) {
  return JSON.stringify(
    {
      name: appName || 'My Site',
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: '#ffffff',
      background_color: '#ffffff',
      display: 'standalone',
    },
    null,
    2
  )
}

export function buildHtmlSnippet(hasFullSet) {
  const lines = [
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
  ]
  if (hasFullSet) {
    lines.push('<link rel="icon" type="image/x-icon" href="/favicon.ico">')
    lines.push('<link rel="manifest" href="/site.webmanifest">')
  }
  return lines.join('\n')
}
