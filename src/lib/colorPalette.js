import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb } from './color'

const normHue = (h) => ((h % 360) + 360) % 360

export const SCHEMES = [
  { key: 'complementary', label: 'Complementary' },
  { key: 'analogous', label: 'Analogous' },
  { key: 'triadic', label: 'Triadic' },
  { key: 'split-complementary', label: 'Split-Complementary' },
  { key: 'monochromatic', label: 'Monochromatic' },
]

export function generateScheme(baseHex, scheme) {
  const hsl = rgbToHsl(hexToRgb(baseHex))
  const make = (h, s = hsl.s, l = hsl.l) => rgbToHex(hslToRgb({ h: normHue(h), s, l }))

  switch (scheme) {
    case 'complementary':
      return [make(hsl.h), make(hsl.h + 180)]
    case 'analogous':
      return [make(hsl.h - 30), make(hsl.h), make(hsl.h + 30)]
    case 'triadic':
      return [make(hsl.h), make(hsl.h + 120), make(hsl.h + 240)]
    case 'split-complementary':
      return [make(hsl.h), make(hsl.h + 150), make(hsl.h + 210)]
    case 'monochromatic':
      return [20, 35, 50, 65, 80].map((l) => make(hsl.h, hsl.s, l))
    default:
      return [make(hsl.h)]
  }
}

// A simple bucketed-frequency approach rather than true k-means: round each
// channel down to the nearest `step`, count how often each bucket appears,
// and average the real pixel values within the top buckets — fast, and
// accurate enough for "what are the dominant colors" rather than a
// perceptually-optimal palette.
export function extractDominantColors(imageData, count = 6, step = 32) {
  const buckets = new Map()
  const { data } = imageData
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    const key = `${Math.floor(data[i] / step)},${Math.floor(data[i + 1] / step)},${Math.floor(data[i + 2] / step)}`
    const entry = buckets.get(key)
    if (entry) {
      entry.count += 1
      entry.rSum += data[i]
      entry.gSum += data[i + 1]
      entry.bSum += data[i + 2]
    } else {
      buckets.set(key, { count: 1, rSum: data[i], gSum: data[i + 1], bSum: data[i + 2] })
    }
  }
  return Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, count)
    .map((b) => rgbToHex({ r: Math.round(b.rSum / b.count), g: Math.round(b.gSum / b.count), b: Math.round(b.bSum / b.count) }))
}
