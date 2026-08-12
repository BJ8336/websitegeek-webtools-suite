// Converts a UTC instant into its wall-clock parts as observed in `timeZone`.
export function getZonedParts(date, timeZone) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = dtf.formatToParts(date).reduce((acc, p) => {
    acc[p.type] = p.value
    return acc
  }, {})
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour === '24' ? '0' : parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  }
}

function offsetMsAt(date, timeZone) {
  const zoned = getZonedParts(date, timeZone)
  const asUtc = Date.UTC(zoned.year, zoned.month - 1, zoned.day, zoned.hour, zoned.minute, zoned.second)
  return asUtc - date.getTime()
}

// Converts a "local" date/time — the wall-clock values a person in
// `timeZone` would read — into the real UTC instant (ms) it corresponds to.
// The DTF-based offset lookup only knows the offset *at* a given UTC instant,
// so this guesses using that instant's own offset, then re-checks once more
// against the corrected instant — enough to resolve DST-boundary cases where
// the offset shifts between the guess and the true answer.
export function zonedTimeToUtc(year, month, day, hour, minute, second, timeZone) {
  const guessUtc = Date.UTC(year, month - 1, day, hour, minute, second)
  const offset1 = offsetMsAt(new Date(guessUtc), timeZone)
  const utc1 = guessUtc - offset1
  const offset2 = offsetMsAt(new Date(utc1), timeZone)
  return offset2 === offset1 ? utc1 : guessUtc - offset2
}

export function listTimeZones() {
  if (typeof Intl.supportedValuesOf === 'function') {
    try {
      // "UTC" is a spec-valid Intl timeZone value but Intl.supportedValuesOf
      // doesn't enumerate it (it lists "Etc/UTC" et al instead) — added back
      // explicitly since it's the single most common choice for a dev tool.
      return ['UTC', ...Intl.supportedValuesOf('timeZone')]
    } catch {
      // fall through to the fallback list below
    }
  }
  return ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Kolkata', 'Australia/Sydney']
}

export function getLocalTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}
