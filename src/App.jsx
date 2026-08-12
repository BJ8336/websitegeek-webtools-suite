import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ToolPlaceholder from './components/ToolPlaceholder'
import Home from './pages/Home'
import Pricing from './pages/Pricing'
import NotFound from './pages/NotFound'
import { tools } from './data/toolsConfig'
import MinifyJsCss from './tools/minify-js-css/MinifyJsCss'
import Unminify from './tools/unminify/Unminify'
import CssBeautifier from './tools/css-beautifier/CssBeautifier'
import JsBeautifier from './tools/js-beautifier/JsBeautifier'
import HtmlFormatter from './tools/html-formatter/HtmlFormatter'
import JsonFormatter from './tools/json-formatter/JsonFormatter'
import JsonValidator from './tools/json-validator/JsonValidator'
import JsonMinifier from './tools/json-minifier/JsonMinifier'
import JsonDiff from './tools/json-diff/JsonDiff'
import XmlFormatter from './tools/xml-formatter/XmlFormatter'
import YamlJsonConverter from './tools/yaml-json-converter/YamlJsonConverter'
import SvgOptimizer from './tools/svg-optimizer/SvgOptimizer'
import SyntaxHighlighter from './tools/syntax-highlighter/SyntaxHighlighter'
import Base64Tool from './tools/base64/Base64Tool'
import UrlEncoder from './tools/url-encoder/UrlEncoder'
import UrlParser from './tools/url-parser/UrlParser'
import JwtDecoder from './tools/jwt-decoder/JwtDecoder'
import HashGenerator from './tools/hash-generator/HashGenerator'
import HtmlEntity from './tools/html-entity/HtmlEntity'
import UuidGenerator from './tools/uuid-generator/UuidGenerator'
import TextDiff from './tools/text-diff/TextDiff'
import RegexTester from './tools/regex-tester/RegexTester'
import HttpHeaderParser from './tools/http-header-parser/HttpHeaderParser'
import UnclosedTagFinder from './tools/unclosed-tag-finder/UnclosedTagFinder'
import NumberBaseConverter from './tools/number-base-converter/NumberBaseConverter'
import MarkdownToHtml from './tools/markdown-to-html/MarkdownToHtml'
import Slugify from './tools/slugify/Slugify'
import IpAddressTools from './tools/ip-address-tools/IpAddressTools'
import UtmBuilder from './tools/utm-builder/UtmBuilder'
import MockDataGenerator from './tools/mock-data-generator/MockDataGenerator'
import SqlFormatter from './tools/sql-formatter/SqlFormatter'
import UnixTimestamp from './tools/unix-timestamp/UnixTimestamp'
import CronGenerator from './tools/cron-generator/CronGenerator'
import ColorPicker from './tools/color-picker/ColorPicker'
import PxToRem from './tools/px-to-rem/PxToRem'
import CssGradientGenerator from './tools/css-gradient-generator/CssGradientGenerator'
import CssGridGenerator from './tools/css-grid-generator/CssGridGenerator'
import CssFlexboxGenerator from './tools/css-flexbox-generator/CssFlexboxGenerator'
import HtmlTableGenerator from './tools/html-table-generator/HtmlTableGenerator'
import HtmlEditor from './tools/html-editor/HtmlEditor'
import ColorPaletteGenerator from './tools/color-palette-generator/ColorPaletteGenerator'
import CssInliner from './tools/css-inliner/CssInliner'
import FaviconGenerator from './tools/favicon-generator/FaviconGenerator'
import FontPairingGenerator from './tools/font-pairing-generator/FontPairingGenerator'
import LoremIpsum from './tools/lorem-ipsum/LoremIpsum'

// Tools with a real implementation. Everything else in toolsConfig still
// falls back to ToolPlaceholder until its phase is built.
const TOOL_COMPONENTS = {
  'minify-js-css': MinifyJsCss,
  unminify: Unminify,
  'css-beautifier': CssBeautifier,
  'js-beautifier': JsBeautifier,
  'html-formatter': HtmlFormatter,
  'json-formatter': JsonFormatter,
  'json-validator': JsonValidator,
  'json-minifier': JsonMinifier,
  'json-diff': JsonDiff,
  'xml-formatter': XmlFormatter,
  'yaml-json-converter': YamlJsonConverter,
  'svg-optimizer': SvgOptimizer,
  'syntax-highlighter': SyntaxHighlighter,
  base64: Base64Tool,
  'url-encoder': UrlEncoder,
  'url-parser': UrlParser,
  'jwt-decoder': JwtDecoder,
  'hash-generator': HashGenerator,
  'html-entity': HtmlEntity,
  'uuid-generator': UuidGenerator,
  'text-diff': TextDiff,
  'regex-tester': RegexTester,
  'http-header-parser': HttpHeaderParser,
  'unclosed-tag-finder': UnclosedTagFinder,
  'number-base-converter': NumberBaseConverter,
  'markdown-to-html': MarkdownToHtml,
  slugify: Slugify,
  'ip-address-tools': IpAddressTools,
  'utm-builder': UtmBuilder,
  'mock-data-generator': MockDataGenerator,
  'sql-formatter': SqlFormatter,
  'unix-timestamp': UnixTimestamp,
  'cron-generator': CronGenerator,
  'color-picker': ColorPicker,
  'px-to-rem': PxToRem,
  'css-gradient-generator': CssGradientGenerator,
  'css-grid-generator': CssGridGenerator,
  'css-flexbox-generator': CssFlexboxGenerator,
  'html-table-generator': HtmlTableGenerator,
  'html-editor': HtmlEditor,
  'color-palette-generator': ColorPaletteGenerator,
  'css-inliner': CssInliner,
  'favicon-generator': FaviconGenerator,
  'font-pairing-generator': FontPairingGenerator,
  'lorem-ipsum': LoremIpsum,
}

function App() {
  return (
    <BrowserRouter basename="/web-tools" future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/pricing" element={<Pricing />} />
          {tools.map((tool) => {
            const ToolComponent = TOOL_COMPONENTS[tool.slug]
            return (
              <Route
                key={tool.slug}
                path={`/${tool.slug}`}
                element={ToolComponent ? <ToolComponent /> : <ToolPlaceholder tool={tool} />}
              />
            )
          })}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
