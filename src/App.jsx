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
