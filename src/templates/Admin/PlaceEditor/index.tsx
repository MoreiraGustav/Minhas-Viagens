import { FormEvent, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

import GalleryEditor from '@/components/Admin/GalleryEditor'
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
import { GalleryImage, Location, PlaceDetail } from '@/lib/admin/types'
import AdminLayout from '@/templates/Admin/Layout'
import useResourceEditor from '@/templates/Admin/useResourceEditor'

import * as S from '../editorStyles'

const LocationPicker = dynamic(
  () => import('@/components/Admin/LocationPicker'),
  {
    ssr: false,
    loading: () => <Muted>Carregando mapa…</Muted>
  }
)

export default function PlaceEditor({ id }: { id?: string }) {
  const editor = useResourceEditor<PlaceDetail>({
    endpoint: '/api/admin/places',
    editPath: '/admin/places',
    listPath: '/admin',
    id
  })
  const { doc, loading, error, notice } = editor
  const title = id ? doc?.name || 'Editar local' : 'Novo local'

  return (
    <AdminLayout title={title}>
      <S.Back as={Link} href="/admin">
        ← Locais
      </S.Back>
      <PageHeader>
        <h1>{title}</h1>
        {doc && (
          <S.HeaderInfo>
            <StatusBadge status={doc.status} />
            {doc.status !== 'draft' && (
              <ButtonLink
                $variant="secondary"
                href={`/place/${doc.slug}`}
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
        // remonta o formulário quando o documento é recarregado após salvar
        <PlaceForm
          key={doc?.updatedAt ?? 'new'}
          initial={doc}
          editor={editor}
        />
      )}
    </AdminLayout>
  )
}

type PlaceFormProps = {
  initial: PlaceDetail | null
  editor: ReturnType<typeof useResourceEditor<PlaceDetail>>
}

function PlaceForm({ initial, editor }: PlaceFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugEdited, setSlugEdited] = useState(Boolean(initial))
  const [location, setLocation] = useState<Location | null>(
    initial?.location ?? null
  )
  const [description, setDescription] = useState(initial?.description ?? '')
  const [descriptionChanged, setDescriptionChanged] = useState(false)
  const [gallery, setGallery] = useState<GalleryImage[]>(initial?.gallery ?? [])
  const [uploading, setUploading] = useState(false)
  const [dirty, setDirty] = useState(false)

  const { busy, save, unpublish, remove, setError } = editor
  const slugInvalid = slug !== '' && !SLUG_PATTERN.test(slug)

  // avisa antes de sair da página com alterações não salvas
  useEffect(() => {
    if (!dirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  const change =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setDirty(true)
    }

  function handleNameChange(value: string) {
    change(setName)(value)
    if (!slugEdited) setSlug(slugify(value))
  }

  function submit(publish: boolean) {
    if (!name.trim()) return setError('Informe o nome do local.')
    if (!SLUG_PATTERN.test(slug)) return setError('Informe um slug válido.')
    if (!location) return setError('Marque a localização no mapa.')
    if (gallery.length === 0) return setError('Adicione pelo menos uma imagem.')

    setDirty(false)
    save(
      {
        name,
        slug,
        location,
        gallery: gallery.map((image) => image.id),
        // só envia a descrição se mudou, para não perder formatação que o
        // editor não suporta
        description: !initial || descriptionChanged ? description : undefined
      },
      publish
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    submit(true)
  }

  const disabled = Boolean(busy) || uploading

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack>
        <Card>
          <S.CardTitle>Informações</S.CardTitle>
          <Grid>
            <Field>
              Nome
              <Input
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder="Ex.: Serrinha do Alambari"
                maxLength={200}
                required
              />
            </Field>
            <Field>
              <span>
                Slug <small>— endereço: /place/{slug || '…'}</small>
              </span>
              <Input
                value={slug}
                aria-invalid={slugInvalid}
                onChange={(event) => {
                  setSlugEdited(true)
                  change(setSlug)(event.target.value.toLowerCase())
                }}
                placeholder="serrinha-do-alambari"
                required
              />
            </Field>
          </Grid>
        </Card>

        <Card>
          <S.CardTitle>Localização</S.CardTitle>
          <LocationPicker value={location} onChange={change(setLocation)} />
        </Card>

        <Card>
          <RichTextEditor
            id="description"
            label="Descrição"
            value={description}
            lossy={initial?.descriptionLossy && !descriptionChanged}
            onChange={(value) => {
              setDescriptionChanged(true)
              change(setDescription)(value)
            }}
          />
        </Card>

        <Card>
          <S.CardTitle>Galeria</S.CardTitle>
          <Muted>
            A primeira imagem é usada como capa ao compartilhar o link.
          </Muted>
          <S.Spacer />
          <GalleryEditor
            images={gallery}
            onChange={(update) => {
              setGallery(update)
              setDirty(true)
            }}
            onUploadingChange={setUploading}
          />
        </Card>

        <S.Footer>
          {initial && (
            <S.FooterStart>
              <Button
                type="button"
                $variant="danger"
                disabled={disabled}
                onClick={() => remove(initial.name)}
              >
                {busy === 'delete' ? 'Excluindo…' : 'Excluir'}
              </Button>
              {initial.status !== 'draft' && (
                <Button
                  type="button"
                  $variant="ghost"
                  disabled={disabled}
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
              disabled={disabled}
              onClick={() => submit(false)}
            >
              {busy === 'draft' ? 'Salvando…' : 'Salvar rascunho'}
            </Button>
            <Button type="submit" disabled={disabled}>
              {uploading
                ? 'Aguardando imagens…'
                : busy === 'publish'
                ? 'Publicando…'
                : 'Salvar e publicar'}
            </Button>
          </Actions>
        </S.Footer>
      </Stack>
    </form>
  )
}
