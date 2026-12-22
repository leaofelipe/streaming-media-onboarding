import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { parseSync } from 'vite'

const home = 'src/styles/'

const names =
  'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen'

const hex = '#(?:[\\da-f]{8}|[\\da-f]{6}|[\\da-f]{3,4})(?![\\w-])'
const functions = '(?<![\\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\('
const name = `(?<![\\w-])(?:${names})(?![\\w(-])`

const inCss = new RegExp(`${hex}|${functions}|${name}`, 'gi')

const inString = new RegExp(`(?<![\\w&]|url\\(["']?)${hex}|${functions}`, 'gi')
const nameList = new RegExp(`^\\s*(?:${names})(?:\\s*[;,]\\s*(?:${names}))*\\s*;?\\s*$`, 'i')
const nameInValue = new RegExp(name, 'gi')

// Properties whose value mixes a color with other words, such as "1px solid red".
const styleProperty = /^(background|border|outline|boxShadow|textShadow|filter|textDecoration)/

// Strings that point at something: links, element ids and selectors.
const reference =
  /^(href|xlinkHref|to|id|querySelector|querySelectorAll|closest|matches|getElementById)$/

type Node = { type: string; start: number; [key: string]: unknown }

// Keeps the length and the line breaks, so positions still point at the original source.
const blank = (text: string) => text.replace(/[^\n]/g, ' ')

function colorsInCss(source: string) {
  const values = source
    .replace(/\/\*[\s\S]*?\*\/|"[^"\n]*"|'[^'\n]*'|url\([^)]*\)/g, blank)
    .matchAll(/(?<=[\w-]\s*:)[^;{}]+(?=[;}])/g)

  return [...values].flatMap(value =>
    [...value[0].matchAll(inCss)].map(color => ({
      text: color[0],
      index: value.index + color.index
    }))
  )
}

const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && 'type' in value

// The name of the attribute, property, variable or function that a node gives its strings to.
function ownerName(node: Node): string | undefined {
  const target = { JSXAttribute: 'name', Property: 'key', VariableDeclarator: 'id' }[node.type]
  const owner = node.type === 'CallExpression' ? node.callee : target && node[target]
  if (!isNode(owner)) return undefined

  const named = owner.type === 'MemberExpression' ? owner.property : owner
  return isNode(named) ? String(named.name ?? named.value ?? '') : undefined
}

function colorsInText(text: string, owner: string) {
  if (reference.test(owner)) return []
  if (nameList.test(text)) return [text.trim()]

  const patterns = styleProperty.test(owner) ? [inString, nameInValue] : [inString]
  return patterns.flatMap(pattern => text.match(pattern) ?? [])
}

function colorsInCode(path: string, source: string) {
  const { program, errors } = parseSync(path, source)
  if (errors.length > 0) throw new Error(`${path} could not be parsed: ${errors[0]?.message}`)

  const colors: { text: string; index: number }[] = []

  function visit(node: Node, owner: string) {
    const text =
      node.type === 'Literal'
        ? node.value
        : node.type === 'TemplateElement'
          ? (node.value as { raw: string }).raw
          : undefined

    if (typeof text === 'string') {
      colors.push(...colorsInText(text, owner).map(color => ({ text: color, index: node.start })))
    }

    const nextOwner = ownerName(node) ?? owner
    for (const child of Object.values(node).flat()) if (isNode(child)) visit(child, nextOwner)
  }

  visit(program as unknown as Node, '')
  return colors
}

export function findColors(path: string, source: string): string[] {
  if (path.startsWith(home)) return []

  const colors = path.endsWith('.css') ? colorsInCss(source) : colorsInCode(path, source)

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
