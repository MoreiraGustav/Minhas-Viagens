import { scryptSync, timingSafeEqual } from 'crypto'

// Formato gerado por scripts/hash-password.js: scrypt:<salt base64>:<hash base64>
// (sem "$" para não ser interpretado como variável pelo dotenv do Next)
export function verifyPassword(password: string, stored: string) {
  const [algorithm, saltB64, hashB64] = stored.split(':')
  if (algorithm !== 'scrypt' || !saltB64 || !hashB64) return false

  const expected = Buffer.from(hashB64, 'base64')
  const actual = scryptSync(
    password,
    Buffer.from(saltB64, 'base64'),
    expected.length
  )

  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

// Compara strings em tempo constante (para o e-mail do admin)
export function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB)
}
