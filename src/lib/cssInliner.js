// Rather than hand-rolling a CSS tokenizer, this reuses the browser's own
// CSS parser and Element.matches() for selector matching — the same "trust
// the real parser" approach as xmlFormatter.js (DOMParser) and the Markdown
// tool (marked). A hidden iframe with sandbox="allow-same-origin" gives a
// real, loaded Document (so <style> elements actually populate .sheet,
// which a DOMParser-created document never does) while still blocking any
// embedded <script> in the pasted HTML from executing.

// Encoded as a single comparable integer (ids*10000 + classes*100 + types)
// since only relative ordering matters here, not the raw (a,b,c) triple.
// :not(), :has() etc. count as one ordinary pseudo-class rather than
// recursing into their argument's own specificity — an accepted scope trade-off
// for what real-world email/template CSS actually uses.
export function computeSpecificity(selector) {
  let ids = 0
  let classes = 0
  let types = 0

  let working = selector.replace(/::[\w-]+|:(?:before|after|first-line|first-letter)\b/gi, () => {
    types += 1
    return ' '
  })
  working = working.replace(/#[\w-]+/g, () => {
    ids += 1
    return ' '
  })
  working = working.replace(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(?:\([^)]*\))?/g, () => {
    classes += 1
    return ' '
  })
  const typeMatches = working.match(/[a-zA-Z][\w-]*/g)
  if (typeMatches) types += typeMatches.length

  return ids * 10000 + classes * 100 + types
}

function styleDeclarationEntries(styleDecl) {
  const entries = []
  for (let i = 0; i < styleDecl.length; i++) {
    const prop = styleDecl[i]
    entries.push({
      prop,
      value: styleDecl.getPropertyValue(prop),
      important: styleDecl.getPropertyPriority(prop) === 'important',
    })
  }
  return entries
}

export async function inlineCss(html, css) {
  const isFullDocument = /<html[\s>]/i.test(html)
  const fullHtml = isFullDocument ? html : `<!doctype html><html><head></head><body>${html}</body></html>`

  const iframe = document.createElement('iframe')
  iframe.setAttribute('sandbox', 'allow-same-origin')
  iframe.style.cssText = 'position:fixed; left:-9999px; top:0; width:0; height:0; border:0;'
  document.body.appendChild(iframe)

  try {
    await new Promise((resolve, reject) => {
      iframe.onload = () => resolve()
      iframe.onerror = () => reject(new Error('Could not load the document for processing.'))
      const doc = iframe.contentDocument
      doc.open()
      doc.write(fullHtml)
      doc.close()
    })

    const doc = iframe.contentDocument
    const styleEl = doc.createElement('style')
    styleEl.textContent = css
    doc.head.appendChild(styleEl)

    const sheet = styleEl.sheet
    if (!sheet) throw new Error('Could not parse the provided CSS.')

    // Rules parsed inside the iframe belong to *its* CSSStyleRule
    // constructor, not the parent realm's — `instanceof CSSStyleRule` here
    // would silently be false for every rule. `.type` is a plain numeric
    // property (1 = CSSStyleRule per spec), so it works across realms.
    const STYLE_RULE_TYPE = 1
    const rules = []
    const preservedRuleTexts = []
    let order = 0
    for (const rule of sheet.cssRules) {
      if (rule.type === STYLE_RULE_TYPE) {
        rules.push({ rule, specificity: computeSpecificity(rule.selectorText), order: order++ })
      } else {
        preservedRuleTexts.push(rule.cssText)
      }
    }

    const elements = doc.body.querySelectorAll('*')
    for (const el of elements) {
      const matched = rules.filter((r) => {
        try {
          return el.matches(r.rule.selectorText)
        } catch {
          return false
        }
      })
      matched.sort((x, y) => x.specificity - y.specificity || x.order - y.order)

      const finalProps = new Map()
      for (const { rule } of matched) {
        for (const { prop, value, important } of styleDeclarationEntries(rule.style)) {
          const existing = finalProps.get(prop)
          if (!existing || important || !existing.important) {
            finalProps.set(prop, { value, important })
          }
        }
      }

      // Original inline styles win over stylesheet rules, except a
      // stylesheet rule marked !important still beats a non-important inline value.
      for (const { prop, value, important } of styleDeclarationEntries(el.style)) {
        const existing = finalProps.get(prop)
        if (!existing || important || !existing.important) {
          finalProps.set(prop, { value, important })
        }
      }

      if (finalProps.size > 0) {
        const cssText = Array.from(finalProps.entries())
          .map(([prop, { value, important }]) => `${prop}: ${value}${important ? ' !important' : ''};`)
          .join(' ')
        el.setAttribute('style', cssText)
      }
    }

    styleEl.remove()

    if (isFullDocument) {
      if (preservedRuleTexts.length > 0) {
        const preservedStyle = doc.createElement('style')
        preservedStyle.textContent = preservedRuleTexts.join('\n')
        doc.head.appendChild(preservedStyle)
      }
      return doc.documentElement.outerHTML
    }

    // For fragment input there's no <head> in the returned output, so any
    // preserved @media/@keyframes rules are prepended as their own <style>
    // block rather than attached to a <head> that never gets returned.
    const preservedBlock = preservedRuleTexts.length > 0 ? `<style>\n${preservedRuleTexts.join('\n')}\n</style>\n` : ''
    return preservedBlock + doc.body.innerHTML
  } finally {
    document.body.removeChild(iframe)
  }
}
