import type { NextApiRequest, NextApiResponse } from 'next'

import { methodNotAllowed, setSessionCookie } from '@/lib/auth/api'
import { safeEqual, verifyPassword } from '@/lib/auth/password'
import { createSessionToken } from '@/lib/auth/session'

// Limite simples de tentativas por IP. Fica em memória, então em ambiente
// serverless vale por instância — suficiente para frear força bruta casual.
const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000
const attempts = new Map<string, { count: number; first: number }>()

function getIp(req: NextApiRequest) {
  const forwarded = req.headers['x-forwarded-for']
  const ip = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]
  return ip?.trim() || req.socket.remoteAddress || 'unknown'
}

function isBlocked(ip: string) {
  const entry = attempts.get(ip)
  if (!entry) return false
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(ip)
    return false
  }
  return entry.count >= MAX_ATTEMPTS
}

function registerFailure(ip: string) {
  const entry = attempts.get(ip)
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    attempts.set(ip, { count: 1, first: Date.now() })
  } else {
    entry.count++
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])

  const adminEmail = process.env.ADMIN_EMAIL
  const adminHash = process.env.ADMIN_PASSWORD_HASH
  if (!adminEmail || !adminHash || !process.env.AUTH_SECRET) {
    console.error(
      '[auth] ADMIN_EMAIL, ADMIN_PASSWORD_HASH ou AUTH_SECRET ausentes'
    )
    return res.status(500).json({ error: 'Login não configurado no servidor' })
  }

  const ip = getIp(req)
  if (isBlocked(ip)) {
    return res
      .status(429)
      .json({ error: 'Muitas tentativas. Tente novamente em alguns minutos.' })
  }

  const { email, password } = req.body ?? {}
  const valid =
    typeof email === 'string' &&
    typeof password === 'string' &&
    // calcula as duas comparações sempre, para não vazar qual falhou
    [
      safeEqual(email.trim().toLowerCase(), adminEmail.toLowerCase()),
      verifyPassword(password, adminHash)
    ].every(Boolean)

  if (!valid) {
    registerFailure(ip)
    return res.status(401).json({ error: 'E-mail ou senha inválidos' })
  }

  attempts.delete(ip)
  setSessionCookie(res, await createSessionToken({ email: adminEmail }))
  return res.status(200).json({ ok: true })
}
