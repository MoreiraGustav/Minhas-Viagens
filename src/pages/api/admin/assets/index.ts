import { ClientError } from 'graphql-request'

import adminClient from '@/graphql/admin-client'
import { ADMIN_CREATE_ASSET } from '@/graphql/admin-queries'
import { HttpError, methodNotAllowed, withAdmin } from '@/lib/auth/api'

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|avif)$/i

type CreateAssetResult = {
  createAsset: {
    id: string
    upload: { requestPostData: Record<string, string> } | null
  }
}

// Inicia o upload de uma imagem.
// - Sistema de assets atual: cria o asset e devolve o POST pré-assinado,
//   o navegador envia o arquivo direto para o storage do Hygraph.
// - Projetos no sistema legado não têm o campo `upload`: respondemos
//   `mode: 'legacy'` e o navegador envia para /api/admin/assets/legacy.
export default withAdmin(async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])

  const fileName = req.body?.fileName
  if (typeof fileName !== 'string' || !IMAGE_EXTENSION.test(fileName)) {
    throw new HttpError(400, 'Envie uma imagem (jpg, png, webp, gif ou avif)')
  }

  try {
    const { createAsset } = await adminClient.request<CreateAssetResult>(
      ADMIN_CREATE_ASSET,
      { fileName }
    )
    if (!createAsset.upload) return res.status(200).json({ mode: 'legacy' })

    return res.status(200).json({
      mode: 'direct',
      id: createAsset.id,
      upload: createAsset.upload.requestPostData
    })
  } catch (error) {
    const message =
      error instanceof ClientError ? error.response.errors?.[0]?.message : ''
    if (message && /upload|handle/i.test(message)) {
      return res.status(200).json({ mode: 'legacy' })
    }
    throw error
  }
})
