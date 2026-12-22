import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'

const home = 'src/styles/'

const names =
  'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen'

const hex = '#(?:[\\da-f]{8}|[\\da-f]{6}|[\\da-f]{3,4})(?![\\w-])'
const functions = '(?<![\\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\('
const name = `(?<![\\w-])(?:${names})(?![\\w(-])`

const inCss = new RegExp(`${hex}|${functions}|${name}`, 'gi')

const inCode = [
  // Links and SVG references, such as href="#topo" and url(#fade), are not colors.
  new RegExp(`(?<!(?:href|to)=\\{?["'\`]|url\\(["']?|[\\w.&])${hex}`, 'gi'),
  /(?<![\w-])(?:rgba?|hsla?|hwb|oklab|oklch)\(|(?<=["'`])(?:lab|lch|color)\(/gi,
  // A name is a color when it is the whole string, or part of the value of a style property.
  new RegExp(`(?<=(["'\`]))(?:${names})(?=\\1)`, 'gi'),
  new RegExp(
    `(?<=\\b(?:background|border|outline|boxShadow|textShadow|filter|textDecoration)\\w*\\s*[:=]\\s*\\{?["'\`][^"'\`\\n]*)${name}`,
    'gi'
  )
]

// Keeps the length and the line breaks, so positions still point at the original source.
const blank = (text: string) => text.replace(/[^\n]/g, ' ')

function colorsInCss(source: string) {
  const values = source
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/"[^"\n]*"|'[^'\n]*'|url\([^)]*\)/g, blank)
    .matchAll(/(?<=[\w-]\s*:)[^;{}]+(?=[;}])/g)

  return [...values].flatMap(value =>
    [...value[0].matchAll(inCss)].map(color => ({
      text: color[0],
      index: value.index + color.index
    }))
  )
}

function colorsInCode(source: string) {
  const code = source.replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*/gm, blank)

  return inCode.flatMap(pattern =>
    [...code.matchAll(pattern)].map(color => ({ text: color[0], index: color.index }))
  )
}

export function findColors(path: string, source: string): string[] {
  if (path.startsWith(home)) return []

  const colors = path.endsWith('.css') ? colorsInCss(source) : colorsInCode(source)

  return colors.map(({ text, index }) => {
    const line = source.slice(0, index).split('\n').length
    return `${path}:${line} writes the color "${text}": colors live only in ${home}, use a --color-* variable.`
  })
}

export function findColorsInProject(project: string): string[] {
  return readdirSync(join(project, 'src'), { recursive: true, encoding: 'utf8' })
    .filter(file => /\.(css|tsx?)$/.test(file))
    .map(file => `src/${file.split(sep).join('/')}`)
    .flatMap(path => findColors(path, readFileSync(join(project, path), 'utf8')))
}
