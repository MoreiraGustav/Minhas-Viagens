import { useRouter } from 'next/router'

import PageEditor from '@/templates/Admin/PageEditor'

export default function EditPage() {
  const { query, isReady } = useRouter()

  if (!isReady || typeof query.id !== 'string') return null
  return <PageEditor id={query.id} />
}
