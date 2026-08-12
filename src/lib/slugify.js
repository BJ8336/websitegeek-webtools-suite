// Latinizing accented Latin-script characters (café -> cafe) via Unicode
// NFKD decomposition + stripping combining marks, rather than a hardcoded
// character-replacement table (what most "slugify" packages ship) — fewer
// characters to maintain, and it's built into every modern browser already.
// This does not transliterate non-Latin scripts (Cyrillic, CJK, etc.) into
// Latin phonetics; those characters are simply removed like any other
// non-ASCII character, same as most lightweight slug libraries.
export function slugify(text, options = {}) {
  const { separator = '-', caseMode = 'lower', latinize = true } = options

  let result = text.trim()
  if (latinize) {
    result = result.normalize('NFKD').replace(new RegExp('[\\u0300-\\u036f]', 'g'), '')
  }
  if (caseMode === 'lower') result = result.toLowerCase()
  else if (caseMode === 'upper') result = result.toUpperCase()

  if (separator) {
    const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    result = result
      .replace(/[^a-zA-Z0-9]+/g, separator)
      .replace(new RegExp(`${escaped}{2,}`, 'g'), separator)
      .replace(new RegExp(`^${escaped}+|${escaped}+$`, 'g'), '')
  } else {
    result = result.replace(/[^a-zA-Z0-9]+/g, '')
  }

  return result
}
