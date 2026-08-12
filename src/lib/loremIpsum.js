const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'perspiciatis', 'unde', 'omnis', 'iste', 'natus',
  'error', 'voluptatem', 'accusantium', 'doloremque', 'laudantium', 'totam', 'rem', 'aperiam',
  'eaque', 'ipsa', 'quae', 'ab', 'illo', 'inventore', 'veritatis', 'quasi', 'architecto',
  'beatae', 'vitae', 'dicta', 'sunt', 'explicabo', 'nemo', 'ipsam', 'quia', 'voluptas', 'aspernatur',
  'aut', 'odit', 'fugit', 'consequuntur', 'magni', 'dolores', 'eos', 'ratione', 'sequi', 'nesciunt',
  'neque', 'porro', 'quisquam', 'dolorem', 'adipisci', 'numquam', 'eius', 'modi', 'tempora',
  'incidunt', 'magnam', 'quaerat', 'etiam', 'tortor', 'vel', 'nunc', 'purus', 'faucibus', 'orci',
]

const CLASSIC_OPENING = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'
const CLASSIC_OPENING_WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit']

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)]
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

function generateSentence() {
  const wordCount = randomInt(6, 14)
  const words = Array.from({ length: wordCount }, randomWord)
  if (wordCount > 8) {
    const commaIndex = randomInt(2, wordCount - 3)
    words[commaIndex] += ','
  }
  return `${capitalize(words.join(' '))}.`
}

function generateParagraph() {
  const sentenceCount = randomInt(4, 7)
  return Array.from({ length: sentenceCount }, generateSentence).join(' ')
}

export function generateWords(count, classicOpening) {
  const words = Array.from({ length: count }, randomWord)
  if (classicOpening) {
    for (let i = 0; i < Math.min(count, CLASSIC_OPENING_WORDS.length); i++) {
      words[i] = CLASSIC_OPENING_WORDS[i]
    }
  }
  return `${capitalize(words.join(' '))}.`
}

export function generateSentences(count, classicOpening) {
  const sentences = Array.from({ length: count }, generateSentence)
  if (classicOpening) sentences[0] = CLASSIC_OPENING
  return sentences.join(' ')
}

export function generateParagraphs(count, classicOpening) {
  const paragraphs = Array.from({ length: count }, generateParagraph)
  if (classicOpening) paragraphs[0] = `${CLASSIC_OPENING} ${paragraphs[0]}`
  return paragraphs
}

export function generateLoremIpsum({ mode, count, classicOpening, htmlWrap }) {
  if (mode === 'words') return generateWords(count, classicOpening)
  if (mode === 'sentences') return generateSentences(count, classicOpening)
  const paragraphs = generateParagraphs(count, classicOpening)
  return htmlWrap ? paragraphs.map((p) => `<p>${p}</p>`).join('\n') : paragraphs.join('\n\n')
}
