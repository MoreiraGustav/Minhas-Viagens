import { PlaceSummary } from '@/lib/admin/types'
import ResourceList from '@/templates/Admin/ResourceList'

const getName = (place: PlaceSummary) => place.name
const getPublicPath = (place: PlaceSummary) => `/place/${place.slug}`

export default function AdminPlaces() {
  return (
    <ResourceList<PlaceSummary>
      title="Locais"
      endpoint="/api/admin/places"
      basePath="/admin/places"
      newLabel="Novo local"
      emptyText="Nenhum local cadastrado ainda."
      getName={getName}
      getPublicPath={getPublicPath}
    />
  )
}
