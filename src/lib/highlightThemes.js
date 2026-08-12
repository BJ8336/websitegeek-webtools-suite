// A curated subset of highlight.js's themes, imported as raw CSS text so
// they can be embedded directly in generated HTML output (or offered as a
// separate downloadable stylesheet) — pulling all 100+ shipped themes would
// be overkill for a picker meant to be scanned in a few seconds.
import github from 'highlight.js/styles/github.css?raw'
import atomOneDark from 'highlight.js/styles/atom-one-dark.css?raw'
import monokai from 'highlight.js/styles/monokai.css?raw'
import nord from 'highlight.js/styles/nord.css?raw'
import vs2015 from 'highlight.js/styles/vs2015.css?raw'
import xcode from 'highlight.js/styles/xcode.css?raw'

export const THEMES = [
  { key: 'github', label: 'GitHub (light)', css: github },
  { key: 'atom-one-dark', label: 'Atom One Dark', css: atomOneDark },
  { key: 'monokai', label: 'Monokai', css: monokai },
  { key: 'nord', label: 'Nord', css: nord },
  { key: 'vs2015', label: 'Visual Studio', css: vs2015 },
  { key: 'xcode', label: 'Xcode (light)', css: xcode },
]

export const LANGUAGES = [
  { key: 'auto', label: 'Auto-detect' },
  { key: 'javascript', label: 'JavaScript' },
  { key: 'typescript', label: 'TypeScript' },
  { key: 'python', label: 'Python' },
  { key: 'java', label: 'Java' },
  { key: 'csharp', label: 'C#' },
  { key: 'cpp', label: 'C++' },
  { key: 'c', label: 'C' },
  { key: 'php', label: 'PHP' },
  { key: 'go', label: 'Go' },
  { key: 'rust', label: 'Rust' },
  { key: 'ruby', label: 'Ruby' },
  { key: 'swift', label: 'Swift' },
  { key: 'kotlin', label: 'Kotlin' },
  { key: 'xml', label: 'HTML/XML' },
  { key: 'css', label: 'CSS' },
  { key: 'json', label: 'JSON' },
  { key: 'yaml', label: 'YAML' },
  { key: 'bash', label: 'Bash/Shell' },
  { key: 'sql', label: 'SQL' },
  { key: 'plaintext', label: 'Plain text' },
]

export const DEMO_SNIPPET = `function greet(name) {
  const message = \`Hello, \${name}!\`
  console.log(message)
  return message
}

greet('world')`
