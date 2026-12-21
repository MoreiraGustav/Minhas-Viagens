import type { NextApiRequest, NextApiResponse } from 'next'

import { clearSessionCookie, methodNotAllowed } from '@/lib/auth/api'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST'])

  clearSessionCookie(res)
  return res.status(200).json({ ok: true })
}
