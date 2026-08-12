# WebsiteGeek Web Developer Suite

**Will be live at [websitegeek.net/web-tools](https://websitegeek.net/web-tools/)**

A sibling product to [WebsiteGeek SEO Suite](https://websitegeek.net/seo-tools/) and [WebsiteGeek File Suite](https://websitegeek.net/file-suite/) — free, browser-based developer tools (formatters, converters, generators, encoders). Same architecture: React + Vite SPA, no signup required for free tools, nothing you paste or upload is ever sent to a server. SEO Suite's brand color is blue, File Suite's is amber, this one is indigo — same layout language, visually distinct products.

## Status

**Phase 0 (scaffold) is done.** All 38 planned tools are registered in `toolsConfig.js` and routed, but every one currently falls back to `ToolPlaceholder` — none has a real implementation yet. Build order will follow the same category-by-category pattern used for SEO Suite and File Suite.

**Planned tools (38, all fully client-side — no API of any kind, free or paid):**
- Code & Formatting (11): Minify & Obfuscate JS/CSS, CSS/JS/HTML Beautifier, JSON Formatter/Validator/Minifier/Diff, XML Formatter, YAML Formatter + JSON↔YAML, SVG Optimizer
- Encoding & Security (7): Base64, URL Encode/Decode, URL Parser, JWT Decoder, Hash Generator, HTML Entity Encoder/Decoder, UUID Generator
- Debugging & Testing (3): Text Diff, Regex Tester, HTTP Header Parser (paste-and-parse mode)
- Converters (2): Number Base Converter, Markdown to HTML
- Web & HTTP (3): IP Address Tools (CIDR/subnet/validator — no public-IP lookup, that needs a server), UTM URL Builder, Fake/Mock Data Generator
- Data & SQL (1): SQL Formatter
- Date & Time (2): Unix Timestamp Converter, Cron Generator
- CSS & Design (8): Favicon Generator, Color Picker & Converter, Color Palette Generator + Image Color Extractor, CSS Gradient/Grid/Flexbox Generators, HTML Table Generator, HTML5 Live Editor
- Markdown & Text (1): Lorem Ipsum Generator

**Deliberately scoped out:** a live "what's my public IP" lookup and a "check headers of any live URL" mode — both require a network round-trip a browser can't make on its own (CORS blocks arbitrary cross-origin fetches, and a page can't know its own public IP). Neither needs a *paid* API, but both need at least a small server-side proxy, which breaks the "no server, ever" promise every other tool in this suite makes. Scoped out rather than silently degraded.

**Pro tier:** $39 one-time purchase (not yet wired to real per-tool benefits — `UpgradeModal.jsx` and `Pricing.jsx` both have `TODO` markers where tool-specific Pro benefits should replace the current generic copy, once the first Pro-gated tools are actually built). Shares the SEO Suite's `websitegeek-seo-suite-api` backend as a third product — **the backend does not yet have a `web-tools` entry in its product registry; that needs to be added, plus a `STRIPE_PRICE_ID_WEB_TOOLS` env var, before checkout will work.**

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
