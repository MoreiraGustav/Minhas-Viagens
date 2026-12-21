// Utilitários das rotas /api/admin (somente servidor)
import { HttpError } from '@/lib/auth/http-error'
import { RichTextAST, astToMarkdown, markdownToAst } from '@/lib/richtext'

import { SLUG_PATTERN } from './slug'
import {
  PageDetail,
  PageInput,
  PageSummary,
  PlaceDetail,
  PlaceInput,
  PlaceSummary,
  PublishStatus
} from './types'

type StagedDocument = {
  updatedAt: string
  documentInStages: { updatedAt: string }[]
}

export function getStatus(doc: StagedDocument): PublishStatus {
  const published = doc.documentInStages[0]
  if (!published) return 'draft'
  return new Date(doc.updatedAt) > new Date(published.updatedAt)
    ? 'changed'
    : 'published'
}

export function getId(query: { id?: string | string[] }) {
  if (typeof query.id !== 'string' || !query.id) {
    throw new HttpError(400, 'ID inválido')
  }
  return query.id
}

/* ---------------------------------- Locais --------------------------------- */

export type HygraphPlace = StagedDocument & {
  id: string
  name: string
  slug: string
  location: { latitude: number; longitude: number }
  description: { raw: RichTextAST } | null
  gallery: PlaceDetail['gallery']
}

export const toPlaceSummary = (
  place: StagedDocument & Omit<PlaceSummary, 'status'>
): PlaceSummary => ({
  id: place.id,
  name: place.name,
  slug: place.slug,
  updatedAt: place.updatedAt,
  status: getStatus(place)
})

export function toPlaceDetail(place: HygraphPlace): PlaceDetail {
  const { markdown, lossy } = astToMarkdown(place.description?.raw)
  return {
    ...toPlaceSummary(place),
    location: place.location,
    description: markdown,
    descriptionLossy: lossy,
    gallery: place.gallery
  }
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

function parseSlug(value: unknown) {
  const slug = typeof value === 'string' ? value.trim() : ''
  if (!SLUG_PATTERN.test(slug)) {
    throw new HttpError(
      400,
      'Slug inválido: use apenas letras minúsculas, números e hífens'
    )
  }
  return slug
}

function parseText(value: unknown, field: string, max = 200) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) throw new HttpError(400, `${field} é obrigatório`)
  if (text.length > max) throw new HttpError(400, `${field} é muito longo`)
  return text
}

export function parsePlaceInput(body: unknown): PlaceInput {
  const input = (body ?? {}) as Record<string, unknown>
  const location = (input.location ?? {}) as Record<string, unknown>

  if (
    !isFiniteNumber(location.latitude) ||
    !isFiniteNumber(location.longitude) ||
    Math.abs(location.latitude) > 90 ||
    Math.abs(location.longitude) > 180
  ) {
    throw new HttpError(400, 'Localização inválida')
  }

  const gallery = input.gallery
  if (
    !Array.isArray(gallery) ||
    gallery.length === 0 ||
    !gallery.every((id) => typeof id === 'string' && id)
  ) {
    throw new HttpError(400, 'Adicione pelo menos uma imagem à galeria')
  }

  if (
    input.description !== undefined &&
    typeof input.description !== 'string'
  ) {
    throw new HttpError(400, 'Descrição inválida')
  }

  return {
    name: parseText(input.name, 'Nome'),
    slug: parseSlug(input.slug),
    location: { latitude: location.latitude, longitude: location.longitude },
    description: input.description as string | undefined,
    gallery: gallery as string[],
    publish: input.publish === true
  }
}

// Monta o `data` das mutations createPlace/updatePlace
export function placeData(input: PlaceInput, mode: 'create' | 'update') {
  const data: Record<string, unknown> = {
    name: input.name,
    slug: input.slug,
    location: input.location,
    gallery:
      mode === 'create'
        ? { connect: input.gallery.map((id) => ({ id })) }
        : { set: input.gallery.map((id) => ({ id })) }
  }

  if (input.description !== undefined) {
    data.description = input.description.trim()
      ? markdownToAst(input.description)
      : null
  }

  return data
}

/* --------------------------------- Páginas --------------------------------- */

export type HygraphPage = StagedDocument & {
  id: string
  heading: string
  slug: string
  body: { raw: RichTextAST } | null
}

export const toPageSummary = (
  page: StagedDocument & Omit<PageSummary, 'status'>
): PageSummary => ({
  id: page.id,
  heading: page.heading,
  slug: page.slug,
  updatedAt: page.updatedAt,
  status: getStatus(page)
})

export function toPageDetail(page: HygraphPage): PageDetail {
  const { markdown, lossy } = astToMarkdown(page.body?.raw)
  return { ...toPageSummary(page), body: markdown, bodyLossy: lossy }
}

export function parsePageInput(
  body: unknown,
  mode: 'create' | 'update'
): PageInput {
  const input = (body ?? {}) as Record<string, unknown>

  if (input.body !== undefined && typeof input.body !== 'string') {
    throw new HttpError(400, 'Conteúdo inválido')
  }
  const content = input.body as string | undefined
  if ((mode === 'create' || content !== undefined) && !content?.trim()) {
    throw new HttpError(400, 'Conteúdo é obrigatório')
  }

  return {
    heading: parseText(input.heading, 'Título'),
    slug: parseSlug(input.slug),
    body: content,
    publish: input.publish === true
  }
}

export function pageData(input: PageInput) {
  const data: Record<string, unknown> = {
    heading: input.heading,
    slug: input.slug
  }
  if (input.body !== undefined) data.body = markdownToAst(input.body)
  return data
}
