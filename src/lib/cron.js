export async function describeCron(expression) {
  const { toString } = await import('cronstrue')
  try {
    return toString(expression, { throwExceptionOnParseError: true })
  } catch (err) {
    throw new Error(err?.message || 'Could not parse that cron expression.')
  }
}

export const MINUTES = Array.from({ length: 60 }, (_, i) => i)
export const HOURS = Array.from({ length: 24 }, (_, i) => i)
export const DAYS_OF_MONTH = Array.from({ length: 31 }, (_, i) => i + 1)

export const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
]

export const WEEKDAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
]

export function buildCronExpression(fields) {
  return fields
    .map((f) => {
      if (f.mode === 'every') return '*'
      if (f.mode === 'custom') return f.customValue?.trim() || '*'
      return String(f.value)
    })
    .join(' ')
}

// Parses one cron field ('*', '5', '1-5', '1,3,5', '*/15', '1-10/2') into
// the set of integer values it matches within [min, max].
function parseCronField(field, min, max) {
  const values = new Set()
  for (const part of field.split(',')) {
    const stepMatch = part.match(/^(\*|\d+(?:-\d+)?)\/(\d+)$/)
    if (stepMatch) {
      const [, rangePart, stepStr] = stepMatch
      const step = Number(stepStr)
      let start = min
      let end = max
      if (rangePart !== '*') {
        const rangeMatch = rangePart.match(/^(\d+)(?:-(\d+))?$/)
        start = Number(rangeMatch[1])
        end = rangeMatch[2] !== undefined ? Number(rangeMatch[2]) : max
      }
      for (let v = start; v <= end; v += step) values.add(v)
      continue
    }
    if (part === '*') {
      for (let v = min; v <= max; v++) values.add(v)
      continue
    }
    const rangeMatch = part.match(/^(\d+)-(\d+)$/)
    if (rangeMatch) {
      for (let v = Number(rangeMatch[1]); v <= Number(rangeMatch[2]); v++) values.add(v)
      continue
    }
    if (/^\d+$/.test(part)) {
      values.add(Number(part))
      continue
    }
  }
  return values
}

// Brute-force by-minute search rather than a closed-form solver — simple to
// get right, and cron schedules are minute-grained by definition so there's
// no accuracy lost. Capped at ~139 days of stepping so a pathological
// expression (e.g. a specific day-of-month that rarely lands on the
// required day-of-week) can't hang the UI; returns whatever it found.
export function getNextRunTimes(expression, count = 5, fromDate = new Date(), maxIterations = 200000) {
  const parts = expression.trim().split(/\s+/)
  if (parts.length !== 5) throw new Error('Cron expression must have 5 fields')
  const [minuteField, hourField, domField, monthField, dowField] = parts

  const minutes = parseCronField(minuteField, 0, 59)
  const hours = parseCronField(hourField, 0, 23)
  const doms = parseCronField(domField, 1, 31)
  const months = parseCronField(monthField, 1, 12)
  const dows = parseCronField(dowField, 0, 6)

  const domRestricted = domField !== '*'
  const dowRestricted = dowField !== '*'

  const results = []
  const candidate = new Date(fromDate)
  candidate.setSeconds(0, 0)
  candidate.setMinutes(candidate.getMinutes() + 1)

  let iterations = 0
  while (results.length < count && iterations < maxIterations) {
    iterations++
    const minute = candidate.getMinutes()
    const hour = candidate.getHours()
    const dom = candidate.getDate()
    const month = candidate.getMonth() + 1
    const dow = candidate.getDay()

    // Standard POSIX cron quirk: when both day-of-month and day-of-week are
    // restricted, a match on *either* is enough (not both).
    const domMatches = doms.has(dom)
    const dowMatches = dows.has(dow)
    const dayMatches = domRestricted && dowRestricted ? domMatches || dowMatches : domMatches && dowMatches

    if (minutes.has(minute) && hours.has(hour) && months.has(month) && dayMatches) {
      results.push(new Date(candidate))
    }
    candidate.setMinutes(candidate.getMinutes() + 1)
  }

  return results
}
