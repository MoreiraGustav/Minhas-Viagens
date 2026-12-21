import type { NextApiHandler, NextApiRequest, NextApiResponse } from 'next'
import { ClientError } from 'graphql-request'

import { HttpError } from './http-error'
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  Session,
  verifySessionToken
} from './session'

const isProd = process.env.NODE_ENV === 'production'

export function setSessionCookie(res: NextApiResponse, token: string) {
  res.setHeader(
    'Set-Cookie',
    [
      `${SESSION_COOKIE}=${token}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${SESSION_MAX_AGE}`,
      isProd ? 'Secure' : ''
    ]
      .filter(Boolean)
      .join('; ')
  )
}

export function clearSessionCookie(res: NextApiResponse) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  )
}

export { HttpError }

// Bloqueia requisições de escrita vindas de outro site (CSRF)
function isSameOrigin(req: NextApiRequest) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

type AdminHandler = (
  req: NextApiRequest,
  res: NextApiResponse,
  session: Session
) => unknown | Promise<unknown>

// Envolve uma API route do painel: exige sessão válida e padroniza erros.
// O middleware já protege /api/admin, isto é uma segunda camada.
export function withAdmin(handler: AdminHandler): NextApiHandler {
  return async (req, res) => {
    const session = await verifySessionToken(req.cookies[SESSION_COOKIE])
    if (!session) {
      return res.status(401).json({ error: 'Não autenticado' })
    }

    if (req.method !== 'GET' && !isSameOrigin(req)) {
      return res.status(403).json({ error: 'Origem não permitida' })
    }

    try {
      await handler(req, res, session)
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message })
      }
      if (error instanceof ClientError) {
        const { status, errors } = error.response
        const message =
          status === 401 || status === 403
            ? 'O Hygraph recusou o acesso: verifique GRAPHQL_HOST e as permissões do GRAPHQL_MUTATION_TOKEN'
            : errors?.[0]?.message || `Erro na API do Hygraph (${status})`
        console.error('[admin] Hygraph:', status, errors ?? error.message)
        return res.status(400).json({ error: message })
      }
      console.error('[admin]', error)
      return res.status(500).json({ error: 'Erro interno' })
    }
  }
}

export function methodNotAllowed(res: NextApiResponse, allowed: string[]) {
  res.setHeader('Allow', allowed)
  return res.status(405).json({ error: 'Método não permitido' })
}

// Atualiza as páginas estáticas (ISR) afetadas por uma alteração
export async function revalidate(res: NextApiResponse, paths: string[]) {
  await Promise.all(
    Array.from(new Set(paths)).map((path) =>
      res.revalidate(path).catch((error) => {
        console.warn(`[admin] Falha ao revalidar ${path}:`, error.message)
      })
    )
  )
}
