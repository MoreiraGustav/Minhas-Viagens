import { Readable } from 'stream'

import { endpoint, mutationToken } from '@/graphql/admin-client'
import { HttpError, methodNotAllowed, withAdmin } from '@/lib/auth/api'

// Upload no sistema de assets legado do Hygraph (POST <endpoint>/upload).
// O multipart enviado pelo navegador (campo `fileUpload`) é repassado em
// streaming, sem ser lido em memória. Na Vercel o corpo é limitado a ~4,5 MB.
const MAX_BYTES = 4.5 * 1024 * 1024

export const config = {
  api: { bodyParser: false }
}

export default withAdmin(async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])

  const contentType = req.headers['content-type'] || ''
  if (!contentType.startsWith('multipart/form-data')) {
    throw new HttpError(400, 'Envie o arquivo como multipart/form-data')
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BYTES) {
    throw new HttpError(413, 'Imagem muito grande (máximo 4,5 MB)')
  }

  const response = await fetch(`${endpoint}/upload`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${mutationToken}`,
      'content-type': contentType
    },
    body: Readable.toWeb(req) as ReadableStream,
    // necessário para enviar um corpo em streaming com o fetch do Node
    duplex: 'half'
  } as RequestInit)

  const asset = await response.json().catch(() => null)
  if (!response.ok || !asset?.id) {
    console.error('[admin] Upload legado falhou:', response.status, asset)
    throw new HttpError(502, 'O Hygraph recusou o upload da imagem')
  }

  return res.status(200).json({ id: asset.id })
})
