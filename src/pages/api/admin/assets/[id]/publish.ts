import { ClientError } from 'graphql-request'

import adminClient from '@/graphql/admin-client'
import {
  ADMIN_GET_ASSET_STATUS,
  ADMIN_PUBLISH_ASSET
} from '@/graphql/admin-queries'
import { getId } from '@/lib/admin/server'
import { HttpError, methodNotAllowed, withAdmin } from '@/lib/auth/api'

type AssetStatusResult = {
  asset: {
    upload: { status: string; error: { message: string } | null } | null
  } | null
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Espera o Hygraph terminar de processar o arquivo enviado
async function waitForUpload(id: string) {
  for (let attempt = 0; attempt < 15; attempt++) {
    let result: AssetStatusResult
    try {
      result = await adminClient.request<AssetStatusResult>(
        ADMIN_GET_ASSET_STATUS,
        { id }
      )
    } catch (error) {
      // sistema de assets legado não tem `upload`: o arquivo já está pronto
      if (error instanceof ClientError) return
      throw error
    }

    // status: ASSET_CREATE_PENDING | ASSET_UPDATE_PENDING | ASSET_UPLOAD_COMPLETE
    // | ASSET_ERROR_UPLOAD
    const upload = result.asset?.upload
    if (!result.asset) throw new HttpError(404, 'Imagem não encontrada')
    if (upload?.error || upload?.status.includes('ERROR')) {
      throw new HttpError(
        400,
        upload.error?.message || 'Falha no upload da imagem'
      )
    }
    if (!upload || !upload.status.endsWith('_PENDING')) return
    await wait(1000)
  }
  throw new HttpError(
    504,
    'O Hygraph demorou para processar a imagem, tente novamente'
  )
}

// Publica o asset para que ele apareça no site junto com o local
export default withAdmin(async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])

  const id = getId(req.query)
  await waitForUpload(id)
  const { publishAsset } = await adminClient.request<{
    publishAsset: Record<string, unknown>
  }>(ADMIN_PUBLISH_ASSET, { id })

  return res.status(200).json(publishAsset)
})
