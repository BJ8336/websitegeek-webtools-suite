// Browsers auto-correct malformed HTML while parsing it, so DOMParser can't
// be reused here the way xmlFormatter.js reuses it for XML (there's no
// <parsererror> to inspect — the browser just silently fixes the tree).
// This hand-rolled scanner is deliberately regex-based rather than a full
// tokenizer: it correctly ignores tag-like text inside comments and
// <script>/<style> bodies, but (like most lightweight tag matchers) it does
// not understand `>` or `<` appearing literally inside a quoted attribute
// value — an edge case rare enough in real markup to leave out of scope here.

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

const RAW_TEXT_ELEMENTS = new Set(['script', 'style'])

function maskSpan(chars, start, end) {
  for (let i = start; i < end; i++) {
    if (chars[i] !== '\n') chars[i] = ' '
  }
}

// Blanks out comment bodies and <script>/<style> contents so tag-like text
// inside them is never mistaken for real markup, while every remaining
// character keeps its original index (and therefore line number).
function maskNonMarkup(html) {
  const chars = html.split('')

  const commentRe = /<!--[\s\S]*?-->/g
  let m
  while ((m = commentRe.exec(html))) {
    maskSpan(chars, m.index, m.index + m[0].length)
  }

  const afterComments = chars.join('')
  const rawTagOpenRe = /<(script|style)\b[^<>]*>/gi
  let rm
  while ((rm = rawTagOpenRe.exec(afterComments))) {
    if (rm[0].slice(-2, -1) === '/') continue // self-closed, e.g. <script src="x" />
    const tagName = rm[1].toLowerCase()
    const contentStart = rm.index + rm[0].length
    const closeRe = new RegExp(`</${tagName}\\s*>`, 'i')
    const closeMatch = closeRe.exec(afterComments.slice(contentStart))
    const contentEnd = closeMatch ? contentStart + closeMatch.index : html.length
    maskSpan(chars, contentStart, contentEnd)
  }

  return chars.join('')
}

export function findUnclosedTags(html) {
  const masked = maskNonMarkup(html)
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^<>]*)>/g
  const stack = []
  const issues = []
  let line = 1
  let scanPos = 0
  let match

  const advanceLineTo = (index) => {
    for (let i = scanPos; i < index; i++) {
      if (html[i] === '\n') line++
    }
    scanPos = index
  }

  while ((match = tagRe.exec(masked))) {
    const [, closingSlash, rawName, rest] = match
    advanceLineTo(match.index)
    const name = rawName.toLowerCase()

    if (closingSlash) {
      let depth = -1
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].name === name) {
          depth = i
          break
        }
      }
      if (depth === -1) {
        issues.push({ type: 'stray-close', tag: name, line })
      } else {
        // Anything still open above the matched tag never got its own
        // closing tag — the browser would silently auto-close these too.
        for (let i = stack.length - 1; i > depth; i--) {
          issues.push({ type: 'unclosed', tag: stack[i].name, line: stack[i].line })
        }
        stack.length = depth
      }
    } else {
      const selfClosing = /\/\s*$/.test(rest)
      if (!selfClosing && !VOID_ELEMENTS.has(name)) {
        stack.push({ name, line })
      }
    }
  }

  for (let i = stack.length - 1; i >= 0; i--) {
    issues.push({ type: 'unclosed', tag: stack[i].name, line: stack[i].line })
  }

  issues.sort((a, b) => a.line - b.line)
  return issues
}

// Rebuilds the document with every issue resolved: a stray closing tag is
// dropped, and a tag left open when its enclosing ancestor closes gets an
// inserted closing tag right at that point — the same auto-closing point a
// browser's own parser would pick. maskNonMarkup never changes string
// length, so indices found scanning the masked copy still line up with the
// original `html` used for the actual output.
export function fixUnclosedTags(html) {
  const masked = maskNonMarkup(html)
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^<>]*)>/g
  const stack = []
  const output = []
  let lastIndex = 0
  let match

  while ((match = tagRe.exec(masked))) {
    const [full, closingSlash, rawName, rest] = match
    const name = rawName.toLowerCase()
    const matchStart = match.index
    const matchEnd = match.index + full.length

    if (closingSlash) {
      let depth = -1
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].name === name) {
          depth = i
          break
        }
      }
      if (depth === -1) {
        // Stray close: copy the text before it, then drop the tag itself.
        output.push(html.slice(lastIndex, matchStart))
        lastIndex = matchEnd
      } else {
        output.push(html.slice(lastIndex, matchStart))
        for (let i = stack.length - 1; i > depth; i--) {
          output.push(`</${stack[i].name}>`)
        }
        stack.length = depth
        output.push(html.slice(matchStart, matchEnd))
        lastIndex = matchEnd
      }
    } else {
      const selfClosing = /\/\s*$/.test(rest)
      if (!selfClosing && !VOID_ELEMENTS.has(name)) {
        stack.push({ name })
      }
    }
  }

  output.push(html.slice(lastIndex))
  for (let i = stack.length - 1; i >= 0; i--) {
    output.push(`</${stack[i].name}>`)
  }

  return output.join('')
}

export function issuesToCsv(issues) {
  const escape = (value) => {
    const str = String(value)
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const header = 'line,tag,issue'
  const rows = issues.map((i) => [i.line, i.tag, i.type].map(escape).join(','))
  return [header, ...rows].join('\n')
}

export { VOID_ELEMENTS, RAW_TEXT_ELEMENTS }
