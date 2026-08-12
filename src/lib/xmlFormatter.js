// Pretty-prints XML using the browser's own DOMParser rather than a
// hand-rolled tokenizer — the parser catches real malformed-XML errors for
// free (via the injected <parsererror> element), which a naive
// string-indent approach wouldn't.

function serializeNode(node, indent, depth, lines) {
  const pad = indent.repeat(depth)

  if (node.nodeType === Node.COMMENT_NODE) {
    lines.push(`${pad}<!--${node.data}-->`)
    return
  }

  if (node.nodeType === Node.CDATA_SECTION_NODE) {
    lines.push(`${pad}<![CDATA[${node.data}]]>`)
    return
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return

  const attrs = Array.from(node.attributes)
    .map((attr) => ` ${attr.name}="${attr.value}"`)
    .join('')

  const children = Array.from(node.childNodes).filter((child) => {
    if (child.nodeType === Node.TEXT_NODE) return child.data.trim() !== ''
    return true
  })

  const textOnly =
    children.length === 1 && children[0].nodeType === Node.TEXT_NODE
      ? children[0].data.trim()
      : null

  if (children.length === 0) {
    lines.push(`${pad}<${node.tagName}${attrs} />`)
  } else if (textOnly !== null) {
    lines.push(`${pad}<${node.tagName}${attrs}>${textOnly}</${node.tagName}>`)
  } else {
    lines.push(`${pad}<${node.tagName}${attrs}>`)
    for (const child of children) {
      serializeNode(child, indent, depth + 1, lines)
    }
    lines.push(`${pad}</${node.tagName}>`)
  }
}

export function formatXml(xmlText, indentSize = 2) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml')
  const parserError = doc.querySelector('parsererror')
  if (parserError) {
    throw new Error(parserError.textContent.trim().split('\n')[0])
  }

  const indent = ' '.repeat(indentSize)
  const lines = []

  const declarationMatch = xmlText.match(/^\s*<\?xml[^?]*\?>/)
  if (declarationMatch) lines.push(declarationMatch[0].trim())

  serializeNode(doc.documentElement, indent, 0, lines)
  return lines.join('\n')
}
