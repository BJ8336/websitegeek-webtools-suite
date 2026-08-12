// Plain-English explanations for the headers developers actually run into.
// Not exhaustive — anything not in this table still gets listed, just
// without an explanation, rather than the whole header being dropped.
export const HEADER_EXPLANATIONS = {
  'content-type': 'The media type of the body, e.g. application/json or text/html; charset=utf-8.',
  'content-length': 'Size of the body in bytes.',
  'content-encoding': 'Compression applied to the body, e.g. gzip or br — the client decompresses it before reading.',
  'content-disposition': 'Whether the body should be displayed inline or downloaded as an attachment, and its suggested filename.',
  'cache-control': 'Caching rules for this response, e.g. no-store, max-age=3600, or public/private.',
  etag: 'A fingerprint of this resource version, used with If-None-Match for conditional requests.',
  expires: 'The date after which this response is considered stale.',
  'last-modified': 'When the resource was last changed, used with If-Modified-Since for conditional requests.',
  vary: 'Which request headers affect the response, so caches know when they need a separate cached copy.',
  age: 'Seconds since a caching proxy fetched this response from the origin server.',
  'set-cookie': 'Tells the browser to store a cookie — can appear multiple times for multiple cookies.',
  cookie: 'Cookies the client is sending back to the server.',
  authorization: 'Credentials for the request, e.g. Bearer <token> or Basic <base64>.',
  'www-authenticate': 'Tells the client what authentication scheme is required, sent alongside a 401 response.',
  'access-control-allow-origin': 'Which origins are allowed to read this response in a browser (CORS).',
  'access-control-allow-methods': 'Which HTTP methods are allowed for cross-origin requests.',
  'access-control-allow-headers': 'Which request headers are allowed for cross-origin requests.',
  'access-control-allow-credentials': 'Whether cross-origin requests may include cookies/credentials.',
  'access-control-expose-headers': 'Which response headers a cross-origin script is allowed to read.',
  origin: 'The origin the request is being made from.',
  referer: 'The URL of the page that linked to this request.',
  'referrer-policy': 'How much referrer information is sent when navigating away from this page.',
  'user-agent': 'Identifies the client software making the request.',
  host: 'The domain (and port) the request is addressed to.',
  location: 'Where to redirect to — sent with 3xx responses.',
  'strict-transport-security': 'Tells the browser to only ever connect to this domain over HTTPS (HSTS).',
  'content-security-policy': 'Restricts which sources of scripts, styles, images, etc. the page is allowed to load — mitigates XSS.',
  'x-content-type-options': 'nosniff stops the browser from guessing a different content type than what was declared.',
  'x-frame-options': 'Controls whether this page can be embedded in an <iframe> — mitigates clickjacking.',
  'x-xss-protection': 'Legacy browser XSS filter toggle — mostly superseded by Content-Security-Policy.',
  'permissions-policy': 'Enables or disables browser features (camera, geolocation, etc.) for this page and its iframes.',
  'cross-origin-opener-policy': 'Isolates this page’s browsing context from cross-origin windows that open it.',
  'cross-origin-embedder-policy': 'Requires cross-origin resources to explicitly opt in before this page can load them.',
  'cross-origin-resource-policy': 'Controls which sites are allowed to load this resource.',
  connection: 'Controls whether the underlying network connection stays open after this exchange.',
  'transfer-encoding': 'How the body is encoded for transfer, e.g. chunked.',
  'accept-ranges': 'Whether the server supports partial/range requests for this resource.',
  range: 'Requests only part of a resource, by byte range.',
  'content-range': 'Which byte range of the full resource this response body represents.',
  server: 'Identifies the server software handling the request.',
  date: 'When the response was generated.',
  'retry-after': 'How long to wait before retrying — sent with 429 or 503 responses.',
  'x-request-id': 'A unique identifier for this request, useful for tracing it through logs.',
  'x-powered-by': 'Identifies the framework/technology powering the server — often stripped for security.',
}

function isStatusOrRequestLine(line) {
  return /^HTTP\/\d(\.\d)?\s+\d{3}/i.test(line) || /^[A-Z]+\s+\S+\s+HTTP\/\d(\.\d)?$/i.test(line)
}

export function parseHeaderBlock(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  let startLine = null
  const headers = []

  for (const line of lines) {
    if (isStatusOrRequestLine(line)) {
      startLine = line
      continue
    }
    const separatorIndex = line.indexOf(':')
    if (separatorIndex === -1) continue
    const name = line.slice(0, separatorIndex).trim()
    const value = line.slice(separatorIndex + 1).trim()
    if (!name) continue
    headers.push({
      name,
      value,
      explanation: HEADER_EXPLANATIONS[name.toLowerCase()] || null,
    })
  }

  return { startLine, headers }
}
