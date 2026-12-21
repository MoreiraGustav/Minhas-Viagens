// Gera o valor de ADMIN_PASSWORD_HASH.
// Uso: node scripts/hash-password.js "minha-senha"
const { scryptSync, randomBytes } = require('crypto')

const password = process.argv[2]
if (!password) {
  console.error('Uso: node scripts/hash-password.js "minha-senha"')
  process.exit(1)
}
if (password.length < 10) {
  console.error('Use uma senha com pelo menos 10 caracteres.')
  process.exit(1)
}

const salt = randomBytes(16)
const hash = scryptSync(password, salt, 64)

console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString('base64')}:${hash.toString('base64')}`)
console.log(`AUTH_SECRET=${randomBytes(32).toString('base64url')}`)
