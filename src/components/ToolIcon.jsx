// One small hand-drawn glyph per tool, kept in a single file so the whole
// icon set stays visually consistent (same stroke weight, same viewBox).
const PATHS = {
  // Code & Formatting
  'minify-js-css': (
    <>
      <path d="M4 6l3 4-3 4M16 6l-3 4 3 4" />
      <path d="M9 16l2-12" />
    </>
  ),
  unminify: (
    <>
      <path d="M4 6l3 4-3 4M16 6l-3 4 3 4" opacity="0.4" />
      <path d="M8 5h4M7 8h6M7.5 11h5M8 14h4" />
    </>
  ),
  'css-beautifier': (
    <>
      <path d="M4 4h12v12H4z" />
      <path d="M7 8h6M7 11h4" />
    </>
  ),
  'js-beautifier': (
    <>
      <path d="M4 4h12v12H4z" />
      <path d="M8 8v4a1.5 1.5 0 01-3 0M13 8v3a1.5 1.5 0 01-3 0" />
    </>
  ),
  'html-formatter': (
    <>
      <path d="M4 3l1 13 5 1 5-1 1-13H4z" />
      <path d="M7 7h6M7.5 10h5l-.3 4-2.2.7-2.2-.7-.15-1.5" />
    </>
  ),
  'json-formatter': (
    <>
      <path d="M7 3a2 2 0 00-2 2v3a1.5 1.5 0 01-1.5 1.5A1.5 1.5 0 015 11v3a2 2 0 002 2" />
      <path d="M13 3a2 2 0 012 2v3a1.5 1.5 0 001.5 1.5A1.5 1.5 0 0015 11v3a2 2 0 01-2 2" />
    </>
  ),
  'json-validator': (
    <>
      <path d="M7 3a2 2 0 00-2 2v3a1.5 1.5 0 01-1.5 1.5A1.5 1.5 0 015 11v3a2 2 0 002 2" />
      <path d="M13 3a2 2 0 012 2v3a1.5 1.5 0 001.5 1.5A1.5 1.5 0 0015 11v3a2 2 0 01-2 2" />
      <path d="M8 10.5l1.3 1.3L12 9" />
    </>
  ),
  'json-minifier': (
    <>
      <path d="M7 3a2 2 0 00-2 2v3a1.5 1.5 0 01-1.5 1.5A1.5 1.5 0 015 11v3a2 2 0 002 2" />
      <path d="M13 3a2 2 0 012 2v3a1.5 1.5 0 001.5 1.5A1.5 1.5 0 0015 11v3a2 2 0 01-2 2" />
      <path d="M8.5 10h3" />
    </>
  ),
  'json-diff': (
    <>
      <rect x="3" y="4" width="6" height="12" rx="1" />
      <rect x="11" y="4" width="6" height="12" rx="1" />
      <path d="M5.5 7h2M5.5 9.5h2M13.5 7.5h2M13.5 10.5h2M13.5 13h2" />
    </>
  ),
  'xml-formatter': (
    <>
      <path d="M6 6l-3 4 3 4M14 6l3 4-3 4" />
      <path d="M11.5 4l-3 12" />
    </>
  ),
  'yaml-json-converter': (
    <>
      <rect x="2.5" y="5" width="6" height="10" rx="1" />
      <rect x="11.5" y="5" width="6" height="10" rx="1" />
      <path d="M9 8l1.5 2L9 12M11 8l-1.5 2L11 12" />
    </>
  ),
  'svg-optimizer': (
    <>
      <path d="M10 2l6 3.2v9.6L10 18l-6-3.2V5.2L10 2z" />
      <path d="M7.5 10.5l1.8 1.8L13 8" />
    </>
  ),
  'syntax-highlighter': (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1.5" />
      <path d="M6.5 8l-2 2 2 2M13.5 8l2 2-2 2M11 7l-2 6" opacity="0.5" />
      <path d="M6 6.5h1.5" />
    </>
  ),

  // Encoding & Security
  base64: (
    <>
      <rect x="3" y="6" width="14" height="8" rx="1.5" />
      <path d="M6 9.5h1.5M9 9.5h1.5M12.5 9.5H14M6 12h8" />
    </>
  ),
  'url-encoder': (
    <>
      <path d="M8 5H5a2 2 0 00-2 2v6a2 2 0 002 2h3M12 5h3a2 2 0 012 2v6a2 2 0 01-2 2h-3" />
      <path d="M12 4l-4 12" />
    </>
  ),
  'url-parser': (
    <>
      <path d="M4 8a3 3 0 013-3h1M16 12a3 3 0 01-3 3h-1" />
      <path d="M8 12a3 3 0 003 3M12 8a3 3 0 00-3-3" />
      <path d="M7.5 4.5h1M11.5 15.5h1" />
    </>
  ),
  'jwt-decoder': (
    <>
      <rect x="3" y="5" width="14" height="4" rx="1" />
      <rect x="3" y="11" width="9" height="4" rx="1" />
      <circle cx="14.5" cy="13" r="2" />
      <path d="M13.7 13l.6.6 1-1.2" />
    </>
  ),
  'hash-generator': (
    <>
      <path d="M7 3l-1.5 14M13 3l-1.5 14M3.5 7h13M2.8 12.5h13" />
    </>
  ),
  'html-entity': (
    <>
      <path d="M4 5l-2 5 2 5M16 5l2 5-2 5" />
      <path d="M8.5 8a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM11.5 11a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" />
    </>
  ),
  'uuid-generator': (
    <>
      <rect x="3" y="5" width="3.5" height="3.5" rx="0.8" />
      <rect x="8.2" y="5" width="3.5" height="3.5" rx="0.8" />
      <rect x="13.4" y="5" width="3.5" height="3.5" rx="0.8" />
      <rect x="5.6" y="11.5" width="3.5" height="3.5" rx="0.8" />
      <rect x="10.9" y="11.5" width="3.5" height="3.5" rx="0.8" />
    </>
  ),

  // Debugging & Testing
  'text-diff': (
    <>
      <path d="M4 4h6v5H4zM10 11h6v5h-6z" />
      <path d="M7 9v2M13 9v2" />
      <path d="M4.5 6h5M10.5 13h5" />
    </>
  ),
  'regex-tester': (
    <>
      <path d="M10 3v9M6 5.5l8 5M14 5.5l-8 5" />
      <circle cx="10" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  'http-header-parser': (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1.5" />
      <path d="M3 8h14" />
      <path d="M6 11.5h3M6 13.5h5" />
    </>
  ),
  'unclosed-tag-finder': (
    <>
      <path d="M3 5l4 5-4 5" />
      <path d="M9 15h8" />
      <path d="M12.5 5.5l3 3-3 3" opacity="0.4" />
    </>
  ),

  // Converters
  'number-base-converter': (
    <>
      <path d="M4 6h3v8H4zM6 6l2 4-2 4" />
      <path d="M12 6h4M12 10h4M12 14h4" />
    </>
  ),
  'markdown-to-html': (
    <>
      <rect x="2.5" y="5" width="6" height="10" rx="1" />
      <path d="M4 12V8l1.3 1.6L6.6 8v4" />
      <path d="M11 8h6M11 11h6M11 14h4" />
    </>
  ),
  slugify: (
    <>
      <path d="M4 7h5M4 10h3M4 13h4" opacity="0.4" />
      <path d="M11 10h5" />
      <path d="M9 7l2 3-2 3" opacity="0.5" />
    </>
  ),

  // Web & HTTP
  'ip-address-tools': (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="M3 10h14M10 3a11 11 0 010 14M10 3a11 11 0 000 14" />
    </>
  ),
  'utm-builder': (
    <>
      <path d="M4 4a3 3 0 013 3v6a3 3 0 003 3" />
      <circle cx="14.5" cy="6" r="2" />
      <circle cx="14.5" cy="14" r="2" />
      <path d="M14.5 8v4" />
    </>
  ),
  'mock-data-generator': (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1.5" />
      <circle cx="7.5" cy="8" r="1.3" />
      <path d="M5 12.5c.5-1.3 1.6-2 2.5-2s2 .7 2.5 2" />
      <path d="M13 8h2M13 11h2" />
    </>
  ),

  // Data & SQL
  'sql-formatter': (
    <>
      <ellipse cx="10" cy="5.5" rx="6" ry="2.2" />
      <path d="M4 5.5V14c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2V5.5" />
      <path d="M4 9.8c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2" />
    </>
  ),

  // Date & Time
  'unix-timestamp': (
    <>
      <circle cx="10" cy="11" r="6.5" />
      <path d="M10 7.5V11l3 1.7" />
      <path d="M7.5 2.5h5" />
    </>
  ),
  'cron-generator': (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4l3 2" />
      <path d="M10 2.3V4M10 16v1.7M17.7 10H16M4 10H2.3" />
    </>
  ),

  // CSS & Design
  'favicon-generator': (
    <>
      <rect x="4" y="4" width="12" height="12" rx="2.5" />
      <path d="M7.5 12.5l1.5-5 1.2 3.5 1.2-3.5 1.6 5" />
    </>
  ),
  'color-picker': (
    <>
      <path d="M4 16l1-4L13 4a1.5 1.5 0 012 2l-8 8-4 1z" />
      <circle cx="14.5" cy="5.5" r="0" />
    </>
  ),
  'color-palette-generator': (
    <>
      <path d="M10 3a7 7 0 100 14c1 0 1.5-.6 1.5-1.4 0-.4-.2-.7-.4-1-.2-.3-.4-.6-.4-1 0-.8.6-1.4 1.4-1.4H13a4 4 0 004-4c0-3-3.1-5.2-7-5.2z" />
      <circle cx="7" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="6.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="13" cy="9" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  'css-gradient-generator': (
    <>
      <rect x="3.5" y="4" width="13" height="12" rx="1.5" />
      <path d="M3.5 8h13M3.5 12h13" opacity="0.5" />
    </>
  ),
  'css-grid-generator': (
    <>
      <rect x="3" y="3" width="14" height="14" rx="1.5" />
      <path d="M3 8.3h14M3 12.6h14M8.3 3v14M12.6 3v14" />
    </>
  ),
  'css-flexbox-generator': (
    <>
      <rect x="3" y="5" width="14" height="10" rx="1.5" />
      <rect x="5" y="7" width="3" height="6" rx="0.6" />
      <rect x="8.7" y="7" width="3" height="6" rx="0.6" />
      <rect x="12.4" y="7" width="3" height="6" rx="0.6" />
    </>
  ),
  'html-table-generator': (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1.5" />
      <path d="M3 8h14M8 4v12M13 4v12" />
    </>
  ),
  'html-editor': (
    <>
      <rect x="3" y="4" width="14" height="12" rx="1.5" />
      <path d="M7 8l-2 2 2 2M13 8l2 2-2 2M11 7l-2 6" />
    </>
  ),
  'css-inliner': (
    <>
      <rect x="3" y="4" width="6" height="12" rx="1" />
      <path d="M11 6h6M11 9h6M11 12h4" />
      <path d="M9 10h2" opacity="0.6" />
    </>
  ),
  'px-to-rem': (
    <>
      <path d="M4 6h4v8H4z" />
      <path d="M6 4v2M6 14v2" />
      <path d="M9.5 10h1.4" />
      <path d="M13 6c2 0 3 1.2 3 3s-1 3-3 3M13 6v8" />
    </>
  ),
  'font-pairing-generator': (
    <>
      <path d="M5 15V6l2.5-2.5L10 6v9" />
      <path d="M5.5 11h4" />
      <path d="M13 15l2-9 2 9" />
      <path d="M13.7 12.5h2.6" />
    </>
  ),

  // Markdown & Text
  'lorem-ipsum': (
    <>
      <path d="M4 4h12v12H4z" />
      <path d="M6.5 7.5h7M6.5 10h7M6.5 12.5h4.5" />
    </>
  ),
}

function ToolIcon({ slug, className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[slug] || <circle cx="10" cy="10" r="6" />}
    </svg>
  )
}

export default ToolIcon
