import { FormEvent, useState } from 'react'
import Link from 'next/link'

import RichTextEditor from '@/components/Admin/RichTextEditor'
import StatusBadge from '@/components/Admin/StatusBadge'
import {
  Actions,
  Alert,
  Button,
  ButtonLink,
  Card,
  Field,
  Grid,
  Input,
  Muted,
  PageHeader,
  Stack
} from '@/components/Admin/ui'
import { SLUG_PATTERN, slugify } from '@/lib/admin/slug'
import { PageDetail } from '@/lib/admin/types'
import AdminLayout from '@/templates/Admin/Layout'
import useResourceEditor from '@/templates/Admin/useResourceEditor'

import * as S from '../editorStyles'

export default function PageEditor({ id }: { id?: string }) {
  const editor = useResourceEditor<PageDetail>({
    endpoint: '/api/admin/pages',
    editPath: '/admin/pages',
    listPath: '/admin/pages',
    id
  })
  const { doc, loading, error, notice } = editor
  const title = id ? doc?.heading || 'Editar página' : 'Nova página'

  return (
    <AdminLayout title={title}>
      <S.Back as={Link} href="/admin/pages">
        ← Páginas
      </S.Back>
      <PageHeader>
        <h1>{title}</h1>
        {doc && (
          <S.HeaderInfo>
            <StatusBadge status={doc.status} />
            {doc.status !== 'draft' && (
              <ButtonLink
                $variant="secondary"
                href={`/${doc.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                Ver no site ↗
              </ButtonLink>
            )}
          </S.HeaderInfo>
        )}
      </PageHeader>

      <S.Messages>
        {error && <Alert role="alert">{error}</Alert>}
        {notice && <Alert $tone="success">{notice}</Alert>}
      </S.Messages>

      {loading && <Muted>Carregando…</Muted>}
      {(!id || doc) && (
        <PageForm key={doc?.updatedAt ?? 'new'} initial={doc} editor={editor} />
      )}
    </AdminLayout>
  )
}

type PageFormProps = {
  initial: PageDetail | null
  editor: ReturnType<typeof useResourceEditor<PageDetail>>
}

function PageForm({ initial, editor }: PageFormProps) {
  const [heading, setHeading] = useState(initial?.heading ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugEdited, setSlugEdited] = useState(Boolean(initial))
  const [body, setBody] = useState(initial?.body ?? '')
  const [bodyChanged, setBodyChanged] = useState(false)

  const { busy, save, unpublish, remove, setError } = editor
  const slugInvalid = slug !== '' && !SLUG_PATTERN.test(slug)

  function submit(publish: boolean) {
    if (!heading.trim()) return setError('Informe o título da página.')
    if (!SLUG_PATTERN.test(slug)) return setError('Informe um slug válido.')
    if ((!initial || bodyChanged) && !body.trim())
      return setError('Escreva o conteúdo.')

    save(
      {
        heading,
        slug,
        body: !initial || bodyChanged ? body : undefined
      },
      publish
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    submit(true)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack>
        <Card>
          <Grid>
            <Field>
              Título
              <Input
                value={heading}
                onChange={(event) => {
                  setHeading(event.target.value)
                  if (!slugEdited) setSlug(slugify(event.target.value))
                }}
                placeholder="Ex.: Sobre"
                maxLength={200}
                required
              />
            </Field>
            <Field>
              <span>
                Slug <small>— endereço: /{slug || '…'}</small>
              </span>
              <Input
                value={slug}
                aria-invalid={slugInvalid}
                onChange={(event) => {
                  setSlugEdited(true)
                  setSlug(event.target.value.toLowerCase())
                }}
                placeholder="about"
                required
              />
            </Field>
          </Grid>
        </Card>

        <Card>
          <RichTextEditor
            id="body"
            label="Conteúdo"
            value={body}
            required
            lossy={initial?.bodyLossy && !bodyChanged}
            onChange={(value) => {
              setBodyChanged(true)
              setBody(value)
            }}
          />
        </Card>

        <S.Footer>
          {initial && (
            <S.FooterStart>
              <Button
                type="button"
                $variant="danger"
                disabled={Boolean(busy)}
                onClick={() => remove(initial.heading)}
              >
                {busy === 'delete' ? 'Excluindo…' : 'Excluir'}
              </Button>
              {initial.status !== 'draft' && (
                <Button
                  type="button"
                  $variant="ghost"
                  disabled={Boolean(busy)}
                  onClick={unpublish}
                >
                  {busy === 'unpublish' ? 'Removendo…' : 'Tirar do site'}
                </Button>
              )}
            </S.FooterStart>
          )}
          <Actions>
            <Button
              type="button"
              $variant="secondary"
              disabled={Boolean(busy)}
              onClick={() => submit(false)}
            >
              {busy === 'draft' ? 'Salvando…' : 'Salvar rascunho'}
            </Button>
            <Button type="submit" disabled={Boolean(busy)}>
              {busy === 'publish' ? 'Publicando…' : 'Salvar e publicar'}
            </Button>
          </Actions>
        </S.Footer>
      </Stack>
    </form>
  )
}
