import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'

import StatusBadge from '@/components/Admin/StatusBadge'
import {
  Alert,
  Button,
  ButtonLink,
  Input,
  Muted,
  PageHeader
} from '@/components/Admin/ui'
import { api } from '@/lib/admin/client'
import { PublishStatus } from '@/lib/admin/types'
import AdminLayout from '@/templates/Admin/Layout'

import * as S from './styles'

type Item = {
  id: string
  slug: string
  status: PublishStatus
  updatedAt: string
}

type ResourceListProps<T extends Item> = {
  title: string
  endpoint: string
  basePath: string
  newLabel: string
  emptyText: string
  getName: (item: T) => string
  getPublicPath: (item: T) => string
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short'
})

export default function ResourceList<T extends Item>({
  title,
  endpoint,
  basePath,
  newLabel,
  emptyText,
  getName,
  getPublicPath
}: ResourceListProps<T>) {
  const [items, setItems] = useState<T[] | null>(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  const load = useCallback(() => {
    api<T[]>(endpoint)
      .then(setItems)
      .catch((err) => setError(err.message))
  }, [endpoint])

  useEffect(load, [load])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!items || !term) return items
    return items.filter((item) =>
      `${getName(item)} ${item.slug}`.toLowerCase().includes(term)
    )
  }, [items, search, getName])

  async function handleDelete(item: T) {
    if (
      !window.confirm(
        `Excluir "${getName(item)}"? Essa ação não pode ser desfeita.`
      )
    ) {
      return
    }
    setDeleting(item.id)
    setError('')
    try {
      await api(`${endpoint}/${item.id}`, { method: 'DELETE' })
      setItems((current) => current?.filter(({ id }) => id !== item.id) ?? null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <AdminLayout title={title}>
      <PageHeader>
        <h1>{title}</h1>
        <ButtonLink as={Link} href={`${basePath}/new`}>
          + {newLabel}
        </ButtonLink>
      </PageHeader>

      {error && <Alert role="alert">{error}</Alert>}

      {items && items.length > 0 && (
        <S.Search>
          <Input
            type="search"
            placeholder="Buscar por nome ou slug…"
            aria-label="Buscar"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </S.Search>
      )}

      {!items && !error && <Muted>Carregando…</Muted>}
      {items?.length === 0 && <Muted>{emptyText}</Muted>}
      {filtered?.length === 0 && items!.length > 0 && (
        <Muted>Nada encontrado.</Muted>
      )}

      {filtered && filtered.length > 0 && (
        <S.List>
          {filtered.map((item) => (
            <S.Row key={item.id}>
              <S.Info>
                <Link href={`${basePath}/${item.id}`}>{getName(item)}</Link>
                <span>/{item.slug}</span>
              </S.Info>
              <StatusBadge status={item.status} />
              <S.Date>{dateFormat.format(new Date(item.updatedAt))}</S.Date>
              <S.RowActions>
                {item.status !== 'draft' && (
                  <ButtonLink
                    $variant="ghost"
                    href={getPublicPath(item)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ver
                  </ButtonLink>
                )}
                <ButtonLink
                  $variant="ghost"
                  as={Link}
                  href={`${basePath}/${item.id}`}
                >
                  Editar
                </ButtonLink>
                <Button
                  $variant="ghost"
                  onClick={() => handleDelete(item)}
                  disabled={deleting === item.id}
                >
                  {deleting === item.id ? 'Excluindo…' : 'Excluir'}
                </Button>
              </S.RowActions>
            </S.Row>
          ))}
        </S.List>
      )}
    </AdminLayout>
  )
}
