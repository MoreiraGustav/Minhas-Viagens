import { astToHtml, astToMarkdown, markdownToAst } from './richtext'

describe('richtext', () => {
  it('converts markdown into Hygraph rich text AST', () => {
    const ast = markdownToAst(
      '## Sobre\n\nCidade **linda** e *fria*, veja [o site](https://a.com).\n\n- um\n- dois'
    )

    expect(ast.children).toEqual([
      { type: 'heading-two', children: [{ text: 'Sobre' }] },
      {
        type: 'paragraph',
        children: [
          { text: 'Cidade ' },
          { text: 'linda', bold: true },
          { text: ' e ' },
          { text: 'fria', italic: true },
          { text: ', veja ' },
          {
            type: 'link',
            href: 'https://a.com',
            children: [{ text: 'o site' }]
          },
          { text: '.' }
        ]
      },
      {
        type: 'bulleted-list',
        children: [
          {
            type: 'list-item',
            children: [{ type: 'list-item-child', children: [{ text: 'um' }] }]
          },
          {
            type: 'list-item',
            children: [
              { type: 'list-item-child', children: [{ text: 'dois' }] }
            ]
          }
        ]
      }
    ])
  })

  it('surrounds inline links with text nodes', () => {
    const [paragraph] = markdownToAst('[link](https://a.com)').children
    expect(paragraph.children[0]).toEqual({ text: '' })
    expect(paragraph.children[2]).toEqual({ text: '' })
  })

  it('round-trips markdown through the AST', () => {
    const markdown =
      '# Título\n\nTexto com ***ênfase*** e [link](https://a.com)\n\n1. primeiro\n2. segundo\n\n> citação'

    expect(astToMarkdown(markdownToAst(markdown))).toEqual({
      markdown,
      lossy: false
    })
  })

  it('flags content that cannot be represented', () => {
    const { markdown, lossy } = astToMarkdown({
      children: [
        {
          type: 'paragraph',
          children: [{ text: 'sublinhado', underline: true }]
        },
        { type: 'image', src: 'x.png', children: [{ text: '' }] }
      ]
    })

    expect(markdown).toBe('sublinhado')
    expect(lossy).toBe(true)
  })

  it('keeps whitespace outside of mark delimiters', () => {
    const { markdown } = astToMarkdown({
      children: [
        {
          type: 'paragraph',
          children: [
            { text: 'a' },
            { text: ' negrito ', bold: true },
            { text: 'b' }
          ]
        }
      ]
    })

    expect(markdown).toBe('a **negrito** b')
  })

  it('renders escaped HTML for preview', () => {
    const html = astToHtml(
      markdownToAst('<script> **x** [y](javascript:alert(1))')
    )
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('href="javascript')
    expect(html).toContain('<b>x</b>')
  })
})
