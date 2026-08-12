// Structural JSON diff — walks both values in parallel and reports every
// added/removed/changed path. Objects are compared by key, arrays by index
// (not a longest-common-subsequence diff, so reordering a large array shows
// as many per-index changes rather than a single "moved" entry — a
// reasonable trade-off for the typical case of diffing two API responses or
// config files, not a general array-reordering detector).
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function diffValues(a, b, path, out) {
  const aIsObj = isPlainObject(a)
  const bIsObj = isPlainObject(b)
  const aIsArr = Array.isArray(a)
  const bIsArr = Array.isArray(b)

  if (aIsObj && bIsObj) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)])
    for (const key of keys) {
      const childPath = path ? `${path}.${key}` : key
      if (!(key in a)) {
        out.push({ path: childPath, type: 'added', newValue: b[key] })
      } else if (!(key in b)) {
        out.push({ path: childPath, type: 'removed', oldValue: a[key] })
      } else {
        diffValues(a[key], b[key], childPath, out)
      }
    }
    return
  }

  if (aIsArr && bIsArr) {
    const maxLength = Math.max(a.length, b.length)
    for (let i = 0; i < maxLength; i += 1) {
      const childPath = `${path}[${i}]`
      if (i >= a.length) {
        out.push({ path: childPath, type: 'added', newValue: b[i] })
      } else if (i >= b.length) {
        out.push({ path: childPath, type: 'removed', oldValue: a[i] })
      } else {
        diffValues(a[i], b[i], childPath, out)
      }
    }
    return
  }

  if (a !== b) {
    out.push({ path: path || '(root)', type: 'changed', oldValue: a, newValue: b })
  }
}

export function jsonDiff(a, b) {
  const out = []
  diffValues(a, b, '', out)
  return out
}
