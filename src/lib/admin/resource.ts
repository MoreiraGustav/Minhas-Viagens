// Gera as rotas REST do painel para um model do Hygraph (Place, Page...).
//   GET    /api/admin/<model>s       → lista (inclui rascunhos)
//   POST   /api/admin/<model>s       → cria (e publica se `publish: true`)
//   GET    /api/admin/<model>s/:id   → detalhe
//   PUT    /api/admin/<model>s/:id   → atualiza (e publica se `publish: true`)
//   PATCH  /api/admin/<model>s/:id   → { action: 'publish' | 'unpublish' }
//   DELETE /api/admin/<model>s/:id   → exclui
import adminClient from '@/graphql/admin-client'
import {
  HttpError,
  methodNotAllowed,
  revalidate,
  withAdmin
} from '@/lib/auth/api'

import { getId } from './server'

type Queries = {
  list: string
  get: string
  create: string
  update: string
  delete: string
  publish: string
  unpublish: string
}

type ResourceConfig<TDoc, TInput extends { slug: string; publish: boolean }> = {
  model: 'place' | 'page'
  queries: Queries
  parse: (body: unknown, mode: 'create' | 'update') => TInput
  data: (input: TInput, mode: 'create' | 'update') => Record<string, unknown>
  summary: (doc: TDoc) => unknown
  detail: (doc: TDoc) => unknown
  // páginas do site que precisam ser regeneradas quando o documento muda
  paths: (slug: string) => string[]
}

type MutationResult = { id: string; slug: string }

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1)

export function createResource<
  TDoc extends { slug: string },
  TInput extends { slug: string; publish: boolean }
>(config: ResourceConfig<TDoc, TInput>) {
  const { model, queries } = config
  const Model = capitalize(model)

  const fetchOne = async (id: string) => {
    const result = await adminClient.request<Record<string, TDoc | null>>(
      queries.get,
      { id }
    )
    const doc = result[model]
    if (!doc) throw new HttpError(404, 'Não encontrado')
    return doc
  }

  const publish = (id: string) => adminClient.request(queries.publish, { id })

  const list = withAdmin(async (req, res) => {
    if (req.method === 'GET') {
      const result = await adminClient.request<Record<string, TDoc[]>>(
        queries.list
      )
      return res.status(200).json(result[`${model}s`].map(config.summary))
    }

    if (req.method === 'POST') {
      const input = config.parse(req.body, 'create')
      const result = await adminClient.request<Record<string, MutationResult>>(
        queries.create,
        { data: config.data(input, 'create') }
      )
      const created = result[`create${Model}`]
      if (input.publish) await publish(created.id)
      await revalidate(res, config.paths(created.slug))
      return res.status(201).json({ id: created.id })
    }

    return methodNotAllowed(res, ['GET', 'POST'])
  })

  const item = withAdmin(async (req, res) => {
    const id = getId(req.query)

    if (req.method === 'GET') {
      return res.status(200).json(config.detail(await fetchOne(id)))
    }

    if (req.method === 'PUT') {
      const input = config.parse(req.body, 'update')
      const current = await fetchOne(id)
      await adminClient.request(queries.update, {
        id,
        data: config.data(input, 'update')
      })
      if (input.publish) await publish(id)
      await revalidate(res, [
        ...config.paths(current.slug),
        ...config.paths(input.slug)
      ])
      return res.status(200).json({ id })
    }

    if (req.method === 'PATCH') {
      const action = req.body?.action
      if (action !== 'publish' && action !== 'unpublish') {
        throw new HttpError(400, 'Ação inválida')
      }
      const current = await fetchOne(id)
      await adminClient.request(
        action === 'publish' ? queries.publish : queries.unpublish,
        { id }
      )
      await revalidate(res, config.paths(current.slug))
      return res.status(200).json({ id })
    }

    if (req.method === 'DELETE') {
      const result = await adminClient.request<
        Record<string, MutationResult | null>
      >(queries.delete, { id })
      const deleted = result[`delete${Model}`]
      if (!deleted) throw new HttpError(404, 'Não encontrado')
      await revalidate(res, config.paths(deleted.slug))
      return res.status(200).json({ id })
    }

    return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE'])
  })

  return { list, item }
}
