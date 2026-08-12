// Static metadata for every planned tool. Route stubs in App.jsx and the
// homepage tool grid are both generated from this list — add a tool here
// once, it shows up everywhere.

export const TOOL_CATEGORIES = {
  CODE: 'Code & Formatting',
  ENCODING: 'Encoding & Security',
  DEBUGGING: 'Debugging & Testing',
  CONVERTERS: 'Converters',
  WEB_HTTP: 'Web & HTTP',
  DATA_SQL: 'Data & SQL',
  DATE_TIME: 'Date & Time',
  DESIGN: 'CSS & Design',
  MARKDOWN_TEXT: 'Markdown & Text',
}

export const CATEGORY_ORDER = [
  TOOL_CATEGORIES.CODE,
  TOOL_CATEGORIES.ENCODING,
  TOOL_CATEGORIES.DEBUGGING,
  TOOL_CATEGORIES.CONVERTERS,
  TOOL_CATEGORIES.WEB_HTTP,
  TOOL_CATEGORIES.DATA_SQL,
  TOOL_CATEGORIES.DATE_TIME,
  TOOL_CATEGORIES.DESIGN,
  TOOL_CATEGORIES.MARKDOWN_TEXT,
]

export const tools = [
  // --- Code & Formatting ---
  {
    slug: 'minify-js-css',
    name: 'Minify & Obfuscate JS/CSS',
    description: 'Shrink JavaScript and CSS for production, with optional JS obfuscation.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'unminify',
    name: 'Unminify',
    description: 'Reverse minification for JavaScript, JSON, HTML/XML, and CSS — beautify compressed code for debugging and auditing.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'css-beautifier',
    name: 'CSS Beautifier',
    description: 'Reformat minified or messy CSS into clean, readable code.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'js-beautifier',
    name: 'JS Beautifier',
    description: 'Reformat minified or messy JavaScript into clean, readable code.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'html-formatter',
    name: 'HTML Formatter',
    description: 'Reformat minified or messy HTML into clean, indented markup.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Pretty-print JSON with adjustable indentation.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'json-validator',
    name: 'JSON Validator',
    description: 'Check JSON for syntax errors, with the exact line and column of the problem.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'json-minifier',
    name: 'JSON Minifier',
    description: 'Strip whitespace from JSON to make it as small as possible.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'json-diff',
    name: 'JSON Diff',
    description: 'Compare two JSON documents and see exactly what changed.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'xml-formatter',
    name: 'XML Formatter',
    description: 'Pretty-print and validate XML documents.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'yaml-json-converter',
    name: 'YAML Formatter + JSON ↔ YAML',
    description: 'Format YAML, and convert between YAML and JSON in either direction.',
    category: TOOL_CATEGORIES.CODE,
  },
  {
    slug: 'svg-optimizer',
    name: 'SVG Optimizer',
    description: 'Strip editor metadata and redundant markup from SVG exports to shrink file size.',
    category: TOOL_CATEGORIES.CODE,
    hasProFeatures: true,
  },
  {
    slug: 'syntax-highlighter',
    name: 'Online Code Syntax Highlighter',
    description: 'Paste code, pick a language and theme, and generate syntax-highlighted HTML with inline or separate CSS.',
    category: TOOL_CATEGORIES.CODE,
    hasProFeatures: true,
  },

  // --- Encoding & Security ---
  {
    slug: 'base64',
    name: 'Base64 Encode/Decode',
    description: 'Encode text or files to Base64, or decode Base64 back to plain text.',
    category: TOOL_CATEGORIES.ENCODING,
  },
  {
    slug: 'url-encoder',
    name: 'URL Encode/Decode',
    description: 'Percent-encode or decode a URL or URL component.',
    category: TOOL_CATEGORIES.ENCODING,
  },
  {
    slug: 'url-parser',
    name: 'URL Parser',
    description: 'Break a URL down into its protocol, host, path, query params, and fragment.',
    category: TOOL_CATEGORIES.ENCODING,
  },
  {
    slug: 'jwt-decoder',
    name: 'JWT Decoder',
    description: "Decode a JWT's header and payload, and optionally verify its HMAC signature.",
    category: TOOL_CATEGORIES.ENCODING,
  },
  {
    slug: 'hash-generator',
    name: 'Hash Generator',
    description: 'Generate MD5, SHA-1, SHA-256, and SHA-512 hashes from text or a file.',
    category: TOOL_CATEGORIES.ENCODING,
  },
  {
    slug: 'html-entity',
    name: 'HTML Entity Encoder/Decoder',
    description: 'Convert special characters to/from HTML entities.',
    category: TOOL_CATEGORIES.ENCODING,
  },
  {
    slug: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate v4 (random) or v5 (namespaced) UUIDs, one at a time or in bulk.',
    category: TOOL_CATEGORIES.ENCODING,
    hasProFeatures: true,
  },

  // --- Debugging & Testing ---
  {
    slug: 'text-diff',
    name: 'Text Diff / Diff Checker',
    description: 'Compare two blocks of text and highlight every addition and removal.',
    category: TOOL_CATEGORIES.DEBUGGING,
  },
  {
    slug: 'regex-tester',
    name: 'Regex Tester',
    description: 'Test a regular expression against sample text with live match highlighting.',
    category: TOOL_CATEGORIES.DEBUGGING,
  },
  {
    slug: 'http-header-parser',
    name: 'HTTP Header Parser',
    description: 'Paste a raw HTTP header block and get each header explained.',
    category: TOOL_CATEGORIES.DEBUGGING,
  },
  {
    slug: 'unclosed-tag-finder',
    name: 'Unclosed Tag Finder',
    description: 'Paste your HTML and find exactly which tags don\'t close properly, with line numbers.',
    category: TOOL_CATEGORIES.DEBUGGING,
    hasProFeatures: true,
  },

  // --- Converters ---
  {
    slug: 'number-base-converter',
    name: 'Number Base Converter',
    description: 'Convert numbers between decimal, binary, hexadecimal, and octal.',
    category: TOOL_CATEGORIES.CONVERTERS,
  },
  {
    slug: 'markdown-to-html',
    name: 'Markdown to HTML Converter',
    description: 'Convert Markdown to clean HTML with a live preview.',
    category: TOOL_CATEGORIES.CONVERTERS,
    hasProFeatures: true,
  },
  {
    slug: 'slugify',
    name: 'Slugify',
    description: 'Convert any string into a clean, SEO-friendly URL slug — with separator, case, and latinization options.',
    category: TOOL_CATEGORIES.CONVERTERS,
  },

  // --- Web & HTTP ---
  {
    slug: 'ip-address-tools',
    name: 'IP Address Tools',
    description: 'CIDR/subnet calculator, IPv4↔binary conversion, and IPv4/IPv6 validation.',
    category: TOOL_CATEGORIES.WEB_HTTP,
  },
  {
    slug: 'utm-builder',
    name: 'UTM URL Builder',
    description: 'Build a campaign URL with UTM source, medium, campaign, and term/content params.',
    category: TOOL_CATEGORIES.WEB_HTTP,
  },
  {
    slug: 'mock-data-generator',
    name: 'Fake/Mock Data Generator',
    description: 'Generate realistic fake names, emails, addresses, and more for testing.',
    category: TOOL_CATEGORIES.WEB_HTTP,
    hasProFeatures: true,
  },

  // --- Data & SQL ---
  {
    slug: 'sql-formatter',
    name: 'SQL Formatter',
    description: 'Pretty-print SQL queries for MySQL, PostgreSQL, and other common dialects.',
    category: TOOL_CATEGORIES.DATA_SQL,
    hasProFeatures: true,
  },

  // --- Date & Time ---
  {
    slug: 'unix-timestamp',
    name: 'Unix Timestamp Converter',
    description: 'Convert between Unix timestamps and human-readable dates, in any timezone.',
    category: TOOL_CATEGORIES.DATE_TIME,
  },
  {
    slug: 'cron-generator',
    name: 'Cron Generator',
    description: 'Build a cron expression with a form, or decode an existing one into plain English.',
    category: TOOL_CATEGORIES.DATE_TIME,
    hasProFeatures: true,
  },

  // --- CSS & Design ---
  {
    slug: 'favicon-generator',
    name: 'Favicon Generator',
    description: 'Turn an image into a full favicon set (16×16 through 512×512) in one download.',
    category: TOOL_CATEGORIES.DESIGN,
    hasProFeatures: true,
  },
  {
    slug: 'color-picker',
    name: 'Color Picker & Converter',
    description: 'Pick a color and convert it between HEX, RGB, HSL, and HSV.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'color-palette-generator',
    name: 'Color Palette Generator',
    description: 'Generate a color scheme from a base color, or extract the dominant colors from an image.',
    category: TOOL_CATEGORIES.DESIGN,
    hasProFeatures: true,
  },
  {
    slug: 'css-gradient-generator',
    name: 'CSS Gradient Generator',
    description: 'Design a linear or radial gradient visually and copy the CSS.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'css-grid-generator',
    name: 'CSS Grid Generator',
    description: 'Design a CSS Grid layout visually and copy the generated CSS.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'css-flexbox-generator',
    name: 'CSS Flexbox Generator',
    description: 'Design a Flexbox layout visually and copy the generated CSS.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'html-table-generator',
    name: 'HTML Table Generator',
    description: 'Build an HTML table visually, with a live preview, and copy the markup.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'html-editor',
    name: 'HTML5 Editor with Live Preview',
    description: 'Edit HTML, CSS, and JS side-by-side with an instant live preview.',
    category: TOOL_CATEGORIES.DESIGN,
    hasProFeatures: true,
  },
  {
    slug: 'css-inliner',
    name: 'CSS Inliner',
    description: 'Convert external or internal CSS rules into inline styles — essential for email template compatibility.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'px-to-rem',
    name: 'PX to REM Converter',
    description: 'Convert pixel values to REM units for scalable, accessible web typography.',
    category: TOOL_CATEGORIES.DESIGN,
  },
  {
    slug: 'font-pairing-generator',
    name: 'Google Fonts Pairing Generator',
    description: 'Preview heading/body font combinations from Google Fonts and copy the CSS.',
    category: TOOL_CATEGORIES.DESIGN,
    hasProFeatures: true,
  },

  // --- Markdown & Text ---
  {
    slug: 'lorem-ipsum',
    name: 'Lorem Ipsum Generator',
    description: 'Generate placeholder text by word, sentence, or paragraph count.',
    category: TOOL_CATEGORIES.MARKDOWN_TEXT,
  },
]

export function getToolBySlug(slug) {
  return tools.find((tool) => tool.slug === slug)
}

export function getToolsByCategory(category) {
  return tools.filter((tool) => tool.category === category)
}
