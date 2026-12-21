// Roda tanto no middleware (Edge) quanto nas API routes (Node),
// por isso usa apenas `jose` e nada do módulo `crypto` do Node.
import { SignJWT, jwtVerify } from 'jose'

export const SESSION_COOKIE = 'mv_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 dias

export type Session = {
  email: string
}

function getSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error(
      'AUTH_SECRET deve estar definido com pelo menos 32 caracteres'
    )
  }
  return new TextEncoder().encode(secret)
}

export async function createSessionToken(session: Session) {
  return new SignJWT({ email: session.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret())
}

export async function verifySessionToken(
  token?: string
): Promise<Session | null> {
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ['HS256']
    })
    if (typeof payload.email !== 'string') return null
    if (payload.email !== process.env.ADMIN_EMAIL) return null
    return { email: payload.email }
  } catch {
    return null
  }
}
