// Curated, not exhaustive — Google's own directory has 1,800+ families,
// far more than a picker meant to be scanned in a few seconds needs (the
// same reasoning behind this suite's curated highlight.js themes/languages
// and SQL dialects). This is the one tool in the whole suite allowed to
// call a live CDN (fonts.googleapis.com's free, keyless CSS endpoint) —
// documented in the project README as an explicit, deliberate exception.
export const CURATED_PAIRINGS = [
  { heading: 'Playfair Display', body: 'Source Sans Pro', vibe: 'Editorial' },
  { heading: 'Poppins', body: 'Inter', vibe: 'Modern & clean' },
  { heading: 'Merriweather', body: 'Karla', vibe: 'Warm & readable' },
  { heading: 'Montserrat', body: 'Lora', vibe: 'Bold heading, classic body' },
  { heading: 'Oswald', body: 'Open Sans', vibe: 'Condensed & confident' },
  { heading: 'Cormorant Garamond', body: 'Nunito Sans', vibe: 'Elegant' },
  { heading: 'Space Grotesk', body: 'Work Sans', vibe: 'Techy' },
  { heading: 'Abril Fatface', body: 'Roboto', vibe: 'High-impact display' },
  { heading: 'Josefin Sans', body: 'PT Serif', vibe: 'Geometric meets classic' },
  { heading: 'Bitter', body: 'Mulish', vibe: 'Slab serif, friendly body' },
  { heading: 'DM Serif Display', body: 'DM Sans', vibe: 'Matched family pair' },
  { heading: 'Raleway', body: 'Noto Sans', vibe: 'Thin & versatile' },
]

// A broader (still curated, not exhaustive) list for the Pro free-pick mode.
export const FONT_LIST = [
  'Playfair Display', 'Source Sans Pro', 'Poppins', 'Inter', 'Merriweather', 'Karla',
  'Montserrat', 'Lora', 'Oswald', 'Open Sans', 'Cormorant Garamond', 'Nunito Sans',
  'Space Grotesk', 'Work Sans', 'Abril Fatface', 'Roboto', 'Josefin Sans', 'PT Serif',
  'Bitter', 'Mulish', 'DM Serif Display', 'DM Sans', 'Raleway', 'Noto Sans',
  'Playfair Display SC', 'Libre Baskerville', 'Nunito', 'Rubik', 'Barlow', 'Crimson Text',
  'Archivo', 'IBM Plex Sans', 'IBM Plex Serif', 'Fraunces', 'Manrope', 'Zilla Slab',
  'Quicksand', 'Cabin', 'EB Garamond', 'Sora',
]

export function buildFontsUrl(families) {
  const unique = Array.from(new Set(families))
  const params = unique.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;700`)
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`
}

export function buildCssSnippet(heading, body) {
  const linkTag = `<link rel="stylesheet" href="${buildFontsUrl([heading, body])}">`
  const css = `h1, h2, h3 {\n  font-family: '${heading}', sans-serif;\n}\n\nbody {\n  font-family: '${body}', sans-serif;\n}`
  return `${linkTag}\n\n<style>\n${css}\n</style>`
}
