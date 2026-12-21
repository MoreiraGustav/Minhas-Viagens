// Helpers usados pelas telas do painel (navegador)
import { GalleryImage } from './types'

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

export async function api<T = unknown>(
  url: string,
  { method = 'GET', body }: ApiOptions = {}
) {
  const response = await fetch(url, {
    method,
    headers:
      body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  })

  if (response.status === 401) {
    window.location.href = `/admin/login?next=${encodeURIComponent(
      window.location.pathname
    )}`
    throw new Error('Sessão expirada')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || `Erro ${response.status}`)
  return data as T
}

type UploadInit =
  | { mode: 'direct'; id: string; upload: Record<string, string> }
  | { mode: 'legacy' }

// Campos do POST pré-assinado do Hygraph (sistema de assets atual)
const UPLOAD_FIELDS: Record<string, string> = {
  date: 'X-Amz-Date',
  key: 'key',
  signature: 'X-Amz-Signature',
  algorithm: 'X-Amz-Algorithm',
  policy: 'policy',
  credential: 'X-Amz-Credential',
  securityToken: 'X-Amz-Security-Token'
}

export async function uploadImage(file: File): Promise<GalleryImage> {
  const init = await api<UploadInit>('/api/admin/assets', {
    method: 'POST',
    body: { fileName: file.name }
  })

  let id: string
  if (init.mode === 'direct') {
    const form = new FormData()
    Object.entries(UPLOAD_FIELDS).forEach(([field, name]) => {
      if (init.upload[field]) form.append(name, init.upload[field])
    })
    form.append('file', file)

    const response = await fetch(init.upload.url, {
      method: 'POST',
      body: form
    })
    if (!response.ok) throw new Error('Falha ao enviar a imagem para o Hygraph')
    id = init.id
  } else {
    const form = new FormData()
    form.append('fileUpload', file)

    const response = await fetch('/api/admin/assets/legacy', {
      method: 'POST',
      body: form
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || 'Falha ao enviar a imagem')
    id = data.id
  }

  return api<GalleryImage>(`/api/admin/assets/${id}/publish`, {
    method: 'POST'
  })
}
