// Tipos trocados entre as telas do painel e as rotas /api/admin

export type PublishStatus = 'published' | 'changed' | 'draft'

export type GalleryImage = {
  id: string
  url: string
  width?: number | null
  height?: number | null
  fileName?: string
}

export type Location = {
  latitude: number
  longitude: number
}

export type PlaceSummary = {
  id: string
  name: string
  slug: string
  updatedAt: string
  status: PublishStatus
}

export type PlaceDetail = PlaceSummary & {
  location: Location
  description: string
  descriptionLossy: boolean
  gallery: GalleryImage[]
}

export type PlaceInput = {
  name: string
  slug: string
  location: Location
  // undefined = não alterar a descrição atual
  description?: string
  gallery: string[]
  publish: boolean
}

export type PageSummary = {
  id: string
  heading: string
  slug: string
  updatedAt: string
  status: PublishStatus
}

export type PageDetail = PageSummary & {
  body: string
  bodyLossy: boolean
}

export type PageInput = {
  heading: string
  slug: string
  body?: string
  publish: boolean
}
