# WebsiteGeek WebTools Suite

**Will be live at [websitegeek.net/web-tools](https://websitegeek.net/web-tools/)**

A sibling product to [WebsiteGeek SEO Suite](https://websitegeek.net/seo-tools/) and [WebsiteGeek File Suite](https://websitegeek.net/file-suite/) — free, browser-based developer tools (formatters, converters, generators, encoders). Same architecture: React + Vite SPA, no signup required for free tools, nothing you paste or upload is ever sent to a server. SEO Suite's brand color is blue, File Suite's is amber, this one is indigo — same layout language, visually distinct products.

## Status

**All 45 tools are built and verified.** Build order followed the same category-by-category pattern used for SEO Suite and File Suite, working through all 9 categories.

Markdown & Text: Lorem Ipsum Generator is hand-rolled (no dependency) — a small classical-Latin word bank plus word/sentence/paragraph assembly, with a toggle for the traditional "Lorem ipsum dolor sit amet…" opening and an HTML `<p>`-wrap option for paragraph mode. Verified exact counts across all three modes (words/sentences/paragraphs) and that the classic-opening toggle works correctly in both directions.

CSS & Design (11 tools, the largest single category) was built and verified in five sub-batches. Color Picker/Converter, PX to REM, and the CSS Gradient/Grid/Flexbox/HTML Table generators are hand-rolled (no dependencies) — HSL/HSV/RGB math verified against textbook reference values, generated CSS confirmed via `getComputedStyle` on the live preview rather than visual inspection alone. HTML5 Editor's preview iframe uses `sandbox="allow-scripts"` (an opaque-origin sandbox that still runs JS — unlike every other iframe in this suite, this tool's whole point is executing user-authored code) — verified via `postMessage` that scripts genuinely execute while the parent still can't reach the iframe's DOM. Color Palette Generator's Pro dominant-color extraction (bucketed frequency counting over Canvas pixel data) was checked against a synthetic image with known per-color pixel counts. CSS Inliner reuses the browser's real CSS parser and `Element.matches()` (a hidden `sandbox="allow-same-origin"` iframe, since a `DOMParser` document never populates `<style>.sheet`) for specificity-aware cascade resolution — found and fixed a real bug where `instanceof CSSStyleRule` silently evaluated false for every rule (parsed-in-iframe objects belong to *that* realm's constructor, not the parent's), which meant nothing was ever being inlined despite no visible error; fixed by checking the realm-independent `.type` property instead, verified against specificity conflicts, `!important` in both directions, and `@media` preservation. Favicon Generator hand-rolls a PNG-in-ICO encoder, verified by loading the generated file back through a real `<img>` tag to confirm the browser can actually decode it, plus a JSZip round-trip check for the Pro `.zip` bundle. Google Fonts Pairing Generator — the one tool in the whole suite allowed to call a live CDN — was verified by checking `document.fonts` for real `FontFace` entries registered from Google's actual CSS response, not just that the request didn't error.

Date & Time: Unix Timestamp Converter's timezone conversion is hand-rolled on top of the native `Intl` API (no dependency) — verified against a computed ground truth across UTC, a half-hour-offset zone, and both sides of a US DST boundary, in both directions (timestamp→date and date→timestamp). Found and fixed one real bug during testing: `Intl.supportedValuesOf('timeZone')` doesn't enumerate the literal `"UTC"` value even though it's spec-valid, so the timezone dropdown never offered it — `UTC` is now explicitly prepended to the list. (A second apparent failure, selecting "Asia/Kolkata", turned out to be a false alarm from the test script, not the product — this browser's tzdata only enumerates the canonical `Asia/Calcutta`, which the real dropdown correctly offers instead.) Cron Generator's builder assembles a 5-field expression directly; both builder and decoder pipe through `cronstrue` for the plain-English description, verified against a known-correct multi-field expression.

Data & SQL: SQL Formatter uses the `sql-formatter` package (real per-dialect parsers, not just generic whitespace rules) across 9 curated dialects — verified that dialect selection is functionally meaningful, not cosmetic, by round-tripping T-SQL-specific syntax (`TOP 10`, `[bracket identifiers]`) that a generic formatter would mangle, and that malformed SQL produces a clear parse error with line/column instead of silently producing garbage output.

Web & HTTP: IP Address Tools is hand-rolled (no dependency) — the subnet calculator was verified against the textbook 192.168.1.0/24 example plus RFC 3021 /31 and /32 edge cases, and the IPv6 validator/expander/compressor was verified against `::` compression, an IPv4-mapped tail (`::ffff:192.168.1.1`), and a double-`::` rejection. UTM URL Builder uses the native `URL`/`URLSearchParams` APIs, so it correctly preserves any query params already on the pasted URL. Mock Data Generator uses `@faker-js/faker` (lazy-loaded, ~2MB chunk — same "only loaded when this tool's button is clicked" precedent as `javascript-obfuscator` and `svgo`) for genuinely realistic fake data rather than a small hardcoded name/word list; Pro gates the Job title/Address/City fields, row count above 10, and CSV export/download.

Converters: Number Base Converter uses `BigInt` throughout (not `Number`), so it handles arbitrarily large integers without the precision loss a `Number`-based converter would hit past 2^53 — verified against a 30-digit input that round-tripped exactly. Markdown to HTML uses `marked` for real CommonMark/GFM parsing (tables, strikethrough, etc.), with the live preview rendered in a `sandbox=""` iframe rather than `dangerouslySetInnerHTML` — Markdown's raw-HTML passthrough means pasted content can contain `<script>` tags, and the sandboxed iframe blocks them from executing while still showing the true HTML output (including the script tag) in the separate "HTML source" view; verified by embedding a script that sets a global flag and confirming it never fired. Slugify latinizes accented Latin characters (café → cafe) via Unicode NFKD decomposition instead of a hardcoded replacement table — no dependency needed, and it's more robust than the tables most lightweight slugify packages ship.

Debugging & Testing tools: Text Diff uses `diff` (jsdiff) for real line/word Myers diffing. Regex Tester and HTTP Header Parser are pure native JS (`RegExp`, string parsing) with a curated explanation table for ~40 common headers. Unclosed Tag Finder is a hand-rolled tag-stack scanner (not `DOMParser`, which silently auto-corrects malformed HTML instead of reporting it) — it masks out `<script>`/`<style>` bodies and HTML comments so tag-like text inside them is never mistaken for real markup, and recovers from overlapping/mismatched tags the way a browser would (auto-closing everything above a matched ancestor) while still reporting each tag that never got its own closing tag. Verified against a hand-traced sample with overlapping tags, script/style/comment content containing fake tags, and stray closing tags — all resolved correctly.

Code & Formatting tools use `js-beautify`, `terser`, `javascript-obfuscator`, `js-yaml`, `highlight.js`, `svgo/browser`, and `csso` (not `clean-css` — that package touches Node globals like `process`/`fs` even for a plain in-memory minify call, which throws at runtime in a browser bundle despite building without error; caught during real in-browser testing, not by the build).

Encoding & Security tools are almost entirely native browser APIs (`crypto.subtle`, `crypto.randomUUID`, `URL`/`URLSearchParams`, `atob`/`btoa` via `TextEncoder`/`TextDecoder`, and the browser's own HTML parser for entity decoding) — the one dependency is `spark-md5`, added because Web Crypto has no MD5 (by design; MD5 is cryptographically broken, but still expected on a general-purpose hash tool). JWT signature verification only supports HS256/384/512 (HMAC) — RS/ES algorithms need the issuer's public key, which this tool never has, so it decodes those but shows a clear "can't verify" note instead of pretending to check. UUID v5 was independently cross-checked against a from-scratch SHA-1 computation in the browser (not just visual inspection) since it has no test fixture in this repo.

All 45 tools were functionally tested in-browser, not just build-checked.

**Full tool roster (45, all fully client-side — no API of any kind, free or paid, with one CDN exception noted below):**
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

**Pro tier:** $49 one-time purchase. Shares the SEO Suite's `websitegeek-seo-suite-api` backend as a third product — the backend's product registry has a `web-tools` entry, and both test-mode (Development) and live-mode (Production) `STRIPE_PRICE_ID_WEB_TOOLS` are now configured, verified end-to-end with a real test-mode purchase. Twelve tools gate real Pro features:
- Syntax Highlighter (themes/separate CSS), SVG Optimizer (multipass/precision/viewBox), UUID Generator (v5 + bulk + download), Mock Data Generator (extra fields/count/CSV), Color Palette Generator (image color extraction), Favicon Generator (full size set + .ico + .zip), Google Fonts Pairing Generator (free-pick mode) — the original seven.
- **Unclosed Tag Finder** — free tier keeps full detection unlimited; Pro adds auto-fix (download the corrected HTML) and an exportable CSV issue report. The fix was verified by re-running detection on its own output and confirming zero remaining issues.
- **SQL Formatter** — free tier covers 4 common dialects (Standard SQL, MySQL, PostgreSQL, SQLite); Pro unlocks the other 5 (MariaDB, T-SQL, PL/SQL, BigQuery, Snowflake).
- **Cron Generator** — free tier covers single-value builder fields plus decode; Pro adds advanced field syntax (ranges/lists/steps like `*/15`) and a "next 5 run times" preview, hand-rolled with a brute-force by-minute search verified against the POSIX day-of-month/day-of-week OR rule.
- **Markdown to HTML** — free tier is unlimited live preview + HTML source; Pro adds a one-click self-contained `.html` download.
- **HTML5 Editor** — free tier is unlimited live preview across all 3 panels; Pro adds a bundled `.html` download and one-click formatting (reuses `js-beautify`, already a dependency for the Beautifier tools).

All Pro-gated tools still keep their free tier genuinely useful on its own — nothing was nerfed to create the split.

**Next up:** real payments (Production Stripe price ID + go-live checklist), then whatever comes after — the tool roster itself is done.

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

Mirrors File Suite's structure — see that project's README for the general pattern (`components/`, `context/`, `data/`, `pages/`, `tools/`). One difference worth noting: most tools here take pasted text as input, so there's no shared `FileDropzone`-equivalent component — the handful of tools that do take a file (Favicon Generator, Color Palette Generator's image mode, Hash Generator, Base64) each use a plain `<input type="file">` directly, since none of them share enough drop-zone UI to be worth factoring out.
