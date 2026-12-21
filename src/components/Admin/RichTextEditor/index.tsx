import { useMemo, useRef, useState } from 'react'

import { astToHtml, markdownToAst } from '@/lib/richtext'

import { Alert, TextArea } from '../ui'
import * as S from './styles'

type RichTextEditorProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  lossy?: boolean
  required?: boolean
}

type Tool = {
  label: string
  title: string
  apply: (selected: string) => { text: string; select?: [number, number] }
}

const TOOLS: Tool[] = [
  {
    label: 'B',
    title: 'Negrito',
    apply: (s) => ({ text: `**${s || 'texto'}**`, select: [2, 2] })
  },
  {
    label: 'I',
    title: 'Itálico',
    apply: (s) => ({ text: `*${s || 'texto'}*`, select: [1, 1] })
  },
  {
    label: 'H2',
    title: 'Título',
    apply: (s) => ({ text: `\n## ${s || 'Título'}\n`, select: [4, 1] })
  },
  {
    label: 'H3',
    title: 'Subtítulo',
    apply: (s) => ({ text: `\n### ${s || 'Subtítulo'}\n`, select: [5, 1] })
  },
  {
    label: '• Lista',
    title: 'Lista',
    apply: (s) => ({
      text: `\n${(s || 'item')
        .split('\n')
        .map((line) => `- ${line}`)
        .join('\n')}\n`
    })
  },
  {
    label: '❝',
    title: 'Citação',
    apply: (s) => ({ text: `\n> ${s || 'citação'}\n`, select: [3, 1] })
  },
  {
    label: 'Link',
    title: 'Link',
    apply: (s) => ({
      text: `[${s || 'texto'}](https://)`,
      select: [(s || 'texto').length + 3, 1]
    })
  }
]

export default function RichTextEditor({
  id,
  label,
  value,
  onChange,
  lossy,
  required
}: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const preview = useMemo(
    () => (tab === 'preview' ? astToHtml(markdownToAst(value)) : ''),
    [tab, value]
  )

  function applyTool(tool: Tool) {
    const textarea = textareaRef.current
    if (!textarea) return

    const { selectionStart: start, selectionEnd: end } = textarea
    const { text, select } = tool.apply(value.slice(start, end))
    onChange(value.slice(0, start) + text + value.slice(end))

    // reposiciona a seleção no conteúdo inserido
    requestAnimationFrame(() => {
      textarea.focus()
      const [fromStart, fromEnd] = select ?? [text.length, 0]
      textarea.setSelectionRange(
        start + fromStart,
        start + text.length - fromEnd
      )
    })
  }

  return (
    <S.Wrapper>
      <S.Top>
        <S.Label htmlFor={id}>{label}</S.Label>
        <S.Tabs role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'write'}
            onClick={() => setTab('write')}
          >
            Escrever
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => setTab('preview')}
          >
            Visualizar
          </button>
        </S.Tabs>
      </S.Top>

      {lossy && (
        <Alert $tone="warning">
          O conteúdo atual tem elementos que o editor não suporta (imagens,
          tabelas, sublinhado…). Se você alterar o texto, eles serão perdidos —
          para mantê-los, edite no Hygraph.
        </Alert>
      )}

      {tab === 'write' ? (
        <>
          <S.Toolbar>
            {TOOLS.map((tool) => (
              <button
                key={tool.title}
                type="button"
                title={tool.title}
                aria-label={tool.title}
                onClick={() => applyTool(tool)}
              >
                {tool.label}
              </button>
            ))}
          </S.Toolbar>
          <TextArea
            ref={textareaRef}
            id={id}
            value={value}
            required={required}
            onChange={(event) => onChange(event.target.value)}
          />
          <S.Help>
            Cada linha vira um parágrafo. <code>## título</code> ·{' '}
            <code>- lista</code> · <code>**negrito**</code> ·{' '}
            <code>*itálico*</code> · <code>[link](https://…)</code>
          </S.Help>
        </>
      ) : (
        <S.Preview
          dangerouslySetInnerHTML={{
            __html: preview || '<p class="empty">Nada para visualizar.</p>'
          }}
        />
      )}
    </S.Wrapper>
  )
}
