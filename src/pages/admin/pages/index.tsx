import { PageSummary } from '@/lib/admin/types'
import ResourceList from '@/templates/Admin/ResourceList'

const getName = (page: PageSummary) => page.heading
const getPublicPath = (page: PageSummary) => `/${page.slug}`

export default function AdminPages() {
  return (
    <ResourceList<PageSummary>
      title="Páginas"
      endpoint="/api/admin/pages"
      basePath="/admin/pages"
      newLabel="Nova página"
      emptyText="Nenhuma página cadastrada ainda."
      getName={getName}
      getPublicPath={getPublicPath}
    />
  )
}
