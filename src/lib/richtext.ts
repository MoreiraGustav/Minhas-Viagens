// Conversão entre o Rich Text do Hygraph (AST no formato Slate) e um
// Markdown simplificado usado no editor do painel.
//
// Suportado: parágrafos (uma linha = um parágrafo), # / ## / ### títulos,
// "- " listas, "1. " listas numeradas, "> " citações, **negrito**, *itálico*
// e [links](https://...). O que não cabe nesse formato (imagens, tabelas,
// sublinhado, código...) é sinalizado como `lossy` ao converter para Markdown.

export type RichTextLeaf = {
  text: string
  bold?: boolean
  italic?: boolean
  [mark: string]: unknown
}

export type RichTextElement = {
  type: string
  href?: string
  children: RichTextNode[]
  [attr: string]: unknown
}

export type RichTextNode = RichTextLeaf | RichTextElement

export type RichTextAST = {
  children: RichTextElement[]
}

const HEADINGS = ['heading-one', 'heading-two', 'heading-three']
const SUPPORTED_MARKS = ['text', 'bold', 'italic']

const isElement = (node: RichTextNode): node is RichTextElement =>
  'children' in node && Array.isArray(node.children)

/* ------------------------------ Markdown → AST ----------------------------- */

const SAFE_HREF = /^(https?:|mailto:|\/|#)/i

const INLINE_PATTERN =
  /\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g

function parseInline(text: string): RichTextNode[] {
  const nodes: RichTextNode[] = []
  let lastIndex = 0

  for (const match of Array.from(text.matchAll(INLINE_PATTERN))) {
    const index = match.index ?? 0
    if (index > lastIndex) nodes.push({ text: text.slice(lastIndex, index) })

    const [, boldItalic, bold, italic, linkText, href] = match
    if (boldItalic) nodes.push({ text: boldItalic, bold: true, italic: true })
    else if (bold) nodes.push({ text: bold, bold: true })
    else if (italic) nodes.push({ text: italic, italic: true })
    else if (SAFE_HREF.test(href)) {
      nodes.push({ type: 'link', href, children: [{ text: linkText }] })
    } else nodes.push({ text: match[0] })

    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) nodes.push({ text: text.slice(lastIndex) })

  // No Slate, elementos inline (links) precisam de texto antes e depois
  if (nodes.length === 0 || isElement(nodes[0])) nodes.unshift({ text: '' })
  if (isElement(nodes[nodes.length - 1])) nodes.push({ text: '' })

  return nodes
}

export function markdownToAst(markdown: string): RichTextAST {
  const blocks: RichTextElement[] = []
  let currentList: RichTextElement | null = null

  for (const rawLine of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim()

    if (!line) {
      currentList = null
      continue
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/)
    const bullet = line.match(/^[-*]\s+(.*)$/)
    const numbered = line.match(/^\d+[.)]\s+(.*)$/)
    const quote = line.match(/^>\s?(.*)$/)

    if (bullet || numbered) {
      const type = bullet ? 'bulleted-list' : 'numbered-list'
      if (!currentList || currentList.type !== type) {
        currentList = { type, children: [] }
        blocks.push(currentList)
      }
      currentList.children.push({
        type: 'list-item',
        children: [
          {
            type: 'list-item-child',
            children: parseInline((bullet || numbered)![1])
          }
        ]
      })
      continue
    }

    currentList = null

    if (heading) {
      blocks.push({
        type: HEADINGS[heading[1].length - 1],
        children: parseInline(heading[2])
      })
    } else if (quote) {
      blocks.push({ type: 'block-quote', children: parseInline(quote[1]) })
    } else {
      blocks.push({ type: 'paragraph', children: parseInline(line) })
    }
  }

  return { children: blocks }
}

/* ------------------------------ AST → Markdown ----------------------------- */

export function astToMarkdown(ast?: RichTextAST | null) {
  let lossy = false

  const leafToMarkdown = (leaf: RichTextLeaf) => {
    if (Object.keys(leaf).some((key) => !SUPPORTED_MARKS.includes(key))) {
      lossy = true
    }
    const text = leaf.text.replace(/\n/g, ' ')
    if (!text.trim() || (!leaf.bold && !leaf.italic)) return text

    // marcadores precisam ficar colados no texto: "**a** " e não "**a **"
    const [, before, content, after] = text.match(/^(\s*)(.*?)(\s*)$/)!
    const marker = leaf.bold && leaf.italic ? '***' : leaf.bold ? '**' : '*'
    return `${before}${marker}${content}${marker}${after}`
  }

  const plainText = (nodes: RichTextNode[]): string =>
    nodes
      .map((node) => (isElement(node) ? plainText(node.children) : node.text))
      .join('')

  const inlineToMarkdown = (nodes: RichTextNode[]): string =>
    nodes
      .map((node) => {
        if (!isElement(node)) return leafToMarkdown(node)
        if (node.type === 'link' && node.href) {
          if (
            node.children.some(
              (child) => isElement(child) || child.bold || child.italic
            )
          ) {
            lossy = true
          }
          return `[${plainText(node.children)}](${node.href})`
        }
        lossy = true
        return plainText(node.children)
      })
      .join('')

  const listToMarkdown = (list: RichTextElement) =>
    list.children
      .filter(isElement)
      .map((item, index) => {
        const prefix = list.type === 'numbered-list' ? `${index + 1}. ` : '- '
        const content = item.children
          .filter(isElement)
          .map((child) => {
            if (child.type === 'list-item-child')
              return inlineToMarkdown(child.children)
            lossy = true // listas aninhadas
            return plainText(child.children)
          })
          .join(' ')
        return prefix + content
      })
      .join('\n')

  const blocks = (ast?.children ?? []).map((block) => {
    const headingLevel = HEADINGS.indexOf(block.type)
    if (block.type === 'paragraph') return inlineToMarkdown(block.children)
    if (headingLevel >= 0) {
      return `${'#'.repeat(headingLevel + 1)} ${inlineToMarkdown(
        block.children
      )}`
    }
    if (block.type === 'bulleted-list' || block.type === 'numbered-list') {
      return listToMarkdown(block)
    }
    if (block.type === 'block-quote')
      return `> ${inlineToMarkdown(block.children)}`

    lossy = true
    if (/^heading-/.test(block.type)) return `### ${plainText(block.children)}`
    return plainText(block.children)
  })

  return {
    markdown: blocks.filter((block) => block.trim()).join('\n\n'),
    lossy
  }
}

/* ------------------------- AST → HTML (pré-visualização) ------------------- */

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const safeHref = (href = '') => (SAFE_HREF.test(href) ? escapeHtml(href) : '#')

const TAGS: Record<string, string> = {
  paragraph: 'p',
  'heading-one': 'h1',
  'heading-two': 'h2',
  'heading-three': 'h3',
  'bulleted-list': 'ul',
  'numbered-list': 'ol',
  'list-item': 'li',
  'block-quote': 'blockquote'
}

function nodeToHtml(node: RichTextNode): string {
  if (!isElement(node)) {
    let html = escapeHtml(node.text)
    if (node.bold) html = `<b>${html}</b>`
    if (node.italic) html = `<i>${html}</i>`
    return html
  }

  const inner = node.children.map(nodeToHtml).join('')
  if (node.type === 'link')
    return `<a href="${safeHref(node.href)}">${inner}</a>`
  const tag = TAGS[node.type]
  return tag ? `<${tag}>${inner}</${tag}>` : inner
}

export function astToHtml(ast: RichTextAST) {
  return ast.children.map(nodeToHtml).join('')
}
