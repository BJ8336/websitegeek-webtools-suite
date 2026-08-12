export function parseIPv4(str) {
  const parts = str.trim().split('.')
  if (parts.length !== 4) throw new Error('IPv4 address must have 4 dot-separated octets')
  return parts.map((p) => {
    if (!/^\d{1,3}$/.test(p)) throw new Error(`"${p}" is not a valid octet`)
    const n = Number(p)
    if (n > 255) throw new Error(`"${p}" is out of range (0-255)`)
    return n
  })
}

export function isValidIPv4(str) {
  try {
    parseIPv4(str)
    return true
  } catch {
    return false
  }
}

export function ipv4ToInt(octets) {
  return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0
}

export function intToIPv4(int) {
  return [(int >>> 24) & 255, (int >>> 16) & 255, (int >>> 8) & 255, int & 255].join('.')
}

export function ipv4ToBinary(octets) {
  return octets.map((o) => o.toString(2).padStart(8, '0')).join('.')
}

export function binaryToIPv4(binaryStr) {
  const clean = binaryStr.replace(/[.\s]/g, '')
  if (!/^[01]{32}$/.test(clean)) throw new Error('Binary input must be exactly 32 bits (0s and 1s)')
  const octets = []
  for (let i = 0; i < 32; i += 8) {
    octets.push(parseInt(clean.slice(i, i + 8), 2))
  }
  return octets.join('.')
}

export function calculateSubnet(ipStr, prefix) {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new Error('Prefix must be an integer between 0 and 32')
  }
  const octets = parseIPv4(ipStr)
  const ipInt = ipv4ToInt(octets)
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const networkInt = (ipInt & maskInt) >>> 0
  const broadcastInt = (networkInt | (~maskInt >>> 0)) >>> 0
  const wildcardInt = ~maskInt >>> 0
  const totalAddresses = 2 ** (32 - prefix)

  // /32 is a single host route; /31 is a point-to-point link (RFC 3021) where
  // both addresses are usable — neither has a traditional network/broadcast
  // reservation the way /30 and wider do.
  let usableHosts, firstHostInt, lastHostInt
  if (prefix === 32) {
    usableHosts = 1
    firstHostInt = networkInt
    lastHostInt = networkInt
  } else if (prefix === 31) {
    usableHosts = 2
    firstHostInt = networkInt
    lastHostInt = broadcastInt
  } else {
    usableHosts = totalAddresses - 2
    firstHostInt = networkInt + 1
    lastHostInt = broadcastInt - 1
  }

  return {
    network: intToIPv4(networkInt),
    broadcast: intToIPv4(broadcastInt),
    subnetMask: intToIPv4(maskInt),
    wildcardMask: intToIPv4(wildcardInt),
    firstHost: intToIPv4(firstHostInt),
    lastHost: intToIPv4(lastHostInt),
    totalAddresses,
    usableHosts,
    prefix,
  }
}

// Returns the 8 fully-expanded, zero-padded hex groups, or null if invalid.
// Handles :: compression (at most one) and an IPv4-mapped tail like
// ::ffff:192.168.1.1.
export function parseIPv6(input) {
  let str = input.trim()
  if (!str) return null

  const lastColon = str.lastIndexOf(':')
  const tail = str.slice(lastColon + 1)
  if (tail.includes('.')) {
    const octets = tail.split('.')
    if (octets.length !== 4) return null
    const bytes = []
    for (const o of octets) {
      if (!/^\d{1,3}$/.test(o)) return null
      const n = Number(o)
      if (n > 255) return null
      bytes.push(n)
    }
    const hextets = [((bytes[0] << 8) | bytes[1]).toString(16), ((bytes[2] << 8) | bytes[3]).toString(16)]
    str = str.slice(0, lastColon + 1) + hextets.join(':')
  }

  if ((str.match(/::/g) || []).length > 1) return null

  const hasDoubleColon = str.includes('::')
  let head = str
  let tailPart = ''
  if (hasDoubleColon) {
    const idx = str.indexOf('::')
    head = str.slice(0, idx)
    tailPart = str.slice(idx + 2)
  }

  const headGroups = head === '' ? [] : head.split(':')
  const tailGroups = tailPart === '' ? [] : tailPart.split(':')

  if ([...headGroups, ...tailGroups].some((g) => !/^[0-9a-fA-F]{1,4}$/.test(g))) return null

  const totalGroups = headGroups.length + tailGroups.length
  if (hasDoubleColon) {
    if (totalGroups > 7) return null
  } else if (totalGroups !== 8) {
    return null
  }

  const missing = hasDoubleColon ? 8 - totalGroups : 0
  const fullGroups = [...headGroups, ...Array(missing).fill('0'), ...tailGroups]
  if (fullGroups.length !== 8) return null

  return fullGroups.map((g) => g.padStart(4, '0').toLowerCase())
}

export function isValidIPv6(str) {
  return parseIPv6(str) !== null
}

export function expandIPv6(input) {
  const groups = parseIPv6(input)
  if (!groups) throw new Error('Not a valid IPv6 address')
  return groups.join(':')
}

// RFC 5952 canonical compression: replace the longest run of 2+ all-zero
// groups with "::"; a single zero group is never compressed.
export function compressIPv6(input) {
  const groups = parseIPv6(input)
  if (!groups) throw new Error('Not a valid IPv6 address')
  const stripped = groups.map((g) => g.replace(/^0+(?=.)/, ''))

  let bestStart = -1
  let bestLen = 0
  let curStart = -1
  let curLen = 0
  for (let i = 0; i < 8; i++) {
    if (stripped[i] === '0') {
      if (curStart === -1) curStart = i
      curLen++
      if (curLen > bestLen) {
        bestLen = curLen
        bestStart = curStart
      }
    } else {
      curStart = -1
      curLen = 0
    }
  }

  if (bestLen < 2) return stripped.join(':')
  const before = stripped.slice(0, bestStart)
  const after = stripped.slice(bestStart + bestLen)
  return `${before.join(':')}::${after.join(':')}`
}
