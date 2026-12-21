import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/router'

import { api } from '@/lib/admin/client'
import { PublishStatus } from '@/lib/admin/types'

type Busy = 'draft' | 'publish' | 'unpublish' | 'delete' | null

type Options = {
  endpoint: string // ex.: /api/admin/places
  editPath: string // ex.: /admin/places
  listPath: string // ex.: /admin
  id?: string
}

// Estado e ações comuns às telas de edição (locais e páginas)
export default function useResourceEditor<T extends { status: PublishStatus }>({
  endpoint,
  editPath,
  listPath,
  id
}: Options) {
  const router = useRouter()
  const [doc, setDoc] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState<Busy>(null)

  const created = router.isReady ? router.query.created : undefined
  useEffect(() => {
    if (created === '1') setNotice('Criado com sucesso.')
    if (created === 'unpublished') {
      setError(
        'Salvo como rascunho, mas não foi possível publicar. Tente publicar novamente.'
      )
    }
  }, [created])

  const load = useCallback(async () => {
    if (!id) return
    try {
      setDoc(await api<T>(`${endpoint}/${id}`))
    } catch (err) {
      setError((err as Error).message)
    }
  }, [endpoint, id])

  useEffect(() => {
    load()
  }, [load])

  // mostra o erro no topo da tela (onde ficam as mensagens)
  const showError = useCallback((message: string) => {
    setError(message)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  async function run(action: Exclude<Busy, null>, task: () => Promise<void>) {
    setBusy(action)
    setError('')
    setNotice('')
    try {
      await task()
    } catch (err) {
      showError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const save = (body: Record<string, unknown>, publish: boolean) =>
    run(publish ? 'publish' : 'draft', async () => {
      if (!id) {
        // cria e só depois publica: se a publicação falhar, o documento já
        // existe e o usuário continua na tela de edição dele (sem duplicar)
        const created = await api<{ id: string }>(endpoint, {
          method: 'POST',
          body: { ...body, publish: false }
        })
        let flag = '1'
        if (publish) {
          await api(`${endpoint}/${created.id}`, {
            method: 'PATCH',
            body: { action: 'publish' }
          }).catch(() => (flag = 'unpublished'))
        }
        await router.replace(`${editPath}/${created.id}?created=${flag}`)
        return
      }
      await api(`${endpoint}/${id}`, {
        method: 'PUT',
        body: { ...body, publish }
      })
      await load()
      setNotice(publish ? 'Salvo e publicado no site.' : 'Rascunho salvo.')
    })

  const unpublish = () =>
    run('unpublish', async () => {
      await api(`${endpoint}/${id}`, {
        method: 'PATCH',
        body: { action: 'unpublish' }
      })
      await load()
      setNotice('Removido do site. O conteúdo continua salvo como rascunho.')
    })

  const remove = (name: string) => {
    if (!window.confirm(`Excluir "${name}"? Essa ação não pode ser desfeita.`))
      return
    return run('delete', async () => {
      await api(`${endpoint}/${id}`, { method: 'DELETE' })
      await router.replace(listPath)
    })
  }

  return {
    doc,
    loading: Boolean(id) && !doc && !error,
    error,
    setError: showError,
    notice,
    busy,
    save,
    unpublish,
    remove
  }
}
