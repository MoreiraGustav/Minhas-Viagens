import { useRouter } from 'next/router'

import PlaceEditor from '@/templates/Admin/PlaceEditor'

export default function EditPlace() {
  const { query, isReady } = useRouter()

  if (!isReady || typeof query.id !== 'string') return null
  return <PlaceEditor id={query.id} />
}
