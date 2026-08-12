# WebsiteGeek Web Developer Suite

**Will be live at [websitegeek.net/web-tools](https://websitegeek.net/web-tools/)**

A sibling product to [WebsiteGeek SEO Suite](https://websitegeek.net/seo-tools/) and [WebsiteGeek File Suite](https://websitegeek.net/file-suite/) — free, browser-based developer tools (formatters, converters, generators, encoders). Same architecture: React + Vite SPA, no signup required for free tools, nothing you paste or upload is ever sent to a server. SEO Suite's brand color is blue, File Suite's is amber, this one is indigo — same layout language, visually distinct products.

## Status

**Phase 0 (scaffold) is done.** All 45 planned tools are registered in `toolsConfig.js` and routed, but every one currently falls back to `ToolPlaceholder` — none has a real implementation yet. Build order will follow the same category-by-category pattern used for SEO Suite and File Suite.

**Planned tools (45, all fully client-side — no API of any kind, free or paid, with one CDN exception noted below):**
- Code & Formatting (13): Minify & Obfuscate JS/CSS, Unminify (JS/JSON/HTML/CSS), CSS/JS/HTML Beautifier, JSON Formatter/Validator/Minifier/Diff, XML Formatter, YAML Formatter + JSON↔YAML, SVG Optimizer, Online Code Syntax Highlighter
- Encoding & Security (7): Base64, URL Encode/Decode, URL Parser, JWT Decoder, Hash Generator, HTML Entity Encoder/Decoder, UUID Generator
- Debugging & Testing (4): Text Diff, Regex Tester, HTTP Header Parser (paste-and-parse mode), Unclosed Tag Finder
- Converters (3): Number Base Converter, Markdown to HTML, Slugify
- Web & HTTP (3): IP Address Tools (CIDR/subnet/validator — no public-IP lookup, that needs a server), UTM URL Builder, Fake/Mock Data Generator
- Data & SQL (1): SQL Formatter
- Date & Time (2): Unix Timestamp Converter, Cron Generator
- CSS & Design (11): Favicon Generator, Color Picker & Converter, Color Palette Generator + Image Color Extractor, CSS Gradient/Grid/Flexbox Generators, HTML Table Generator, HTML5 Live Editor, CSS Inliner, PX to REM Converter, Google Fonts Pairing Generator
- Markdown & Text (1): Lorem Ipsum Generator

**Deliberately scoped out:**
- A live "what's my public IP" lookup and a "check headers of any live URL" mode — both require a network round-trip a browser can't make on its own (CORS blocks arbitrary cross-origin fetches, and a page can't know its own public IP). Neither needs a *paid* API, but both need at least a small server-side proxy, which breaks the "no server, ever" promise every other tool in this suite makes.
- URL Shortener — unlike everything else in this suite, a URL shortener is structurally incapable of being client-side, since the whole point is a persistent server-side mapping that outlives the browser tab that created it (short code → long URL, looked up whenever the link is later clicked, however much later that is). There's no client-only version that actually works, no free-API version that doesn't send every submitted URL to a third party, and a real self-hosted version would mean new database/redirect/abuse-moderation infrastructure — a materially bigger commitment than any tool here. Decided against building it rather than compromising the suite's core "nothing ever leaves your browser" promise for one tool.

**The one CDN exception:** the Google Fonts Pairing Generator loads live font previews from Google's free, keyless `fonts.googleapis.com` CSS endpoint — the same class of dependency as loading any web font from a CDN, not a rate-limited or paid API. Pairing *logic* itself runs off a hardcoded font-metadata dataset shipped with the app, so no request is needed for that part.

**One tool is a meaningfully bigger build than the rest of the suite:** CSS Inliner needs a real CSS parser plus selector-matching against the parsed HTML DOM, not just string manipulation. Worth sequencing accordingly rather than assuming uniform effort per tool.

**Pro tier:** $49 one-time purchase (not yet wired to real per-tool benefits — `UpgradeModal.jsx` and `Pricing.jsx` both have `TODO` markers where tool-specific Pro benefits should replace the current generic copy, once the first Pro-gated tools are actually built). Shares the SEO Suite's `websitegeek-seo-suite-api` backend as a third product — **the backend does not yet have a `web-tools` entry in its product registry; that needs to be added, plus a `STRIPE_PRICE_ID_WEB_TOOLS` env var, before checkout will work.**

## Development

```bash
npm install
npm run dev
```

Dev server runs at `http://localhost:5173/web-tools/` (base path matches the planned deploy target `https://websitegeek.net/web-tools/`).

```bash
npm run build
```

Output goes to `dist/`.

## Project structure

Mirrors File Suite's structure — see that project's README for the general pattern (`components/`, `context/`, `data/`, `pages/`, `tools/`). One difference worth noting: most tools here take pasted text as input rather than a file, so there's no `FileDropzone`-equivalent shared component yet — each tool will likely use a plain `<textarea>` input/output pair, added to `/components` once the pattern is established by the first couple of tools built.
