import {
  ADMIN_CREATE_PAGE,
  ADMIN_CREATE_PLACE,
  ADMIN_DELETE_PAGE,
  ADMIN_DELETE_PLACE,
  ADMIN_GET_PAGE,
  ADMIN_GET_PAGES,
  ADMIN_GET_PLACE,
  ADMIN_GET_PLACES,
  ADMIN_PUBLISH_PAGE,
  ADMIN_PUBLISH_PLACE,
  ADMIN_UNPUBLISH_PAGE,
  ADMIN_UNPUBLISH_PLACE,
  ADMIN_UPDATE_PAGE,
  ADMIN_UPDATE_PLACE
} from '@/graphql/admin-queries'

import { createResource } from './resource'
import {
  HygraphPage,
  HygraphPlace,
  pageData,
  parsePageInput,
  parsePlaceInput,
  placeData,
  toPageDetail,
  toPageSummary,
  toPlaceDetail,
  toPlaceSummary
} from './server'

export const places = createResource({
  model: 'place',
  queries: {
    list: ADMIN_GET_PLACES,
    get: ADMIN_GET_PLACE,
    create: ADMIN_CREATE_PLACE,
    update: ADMIN_UPDATE_PLACE,
    delete: ADMIN_DELETE_PLACE,
    publish: ADMIN_PUBLISH_PLACE,
    unpublish: ADMIN_UNPUBLISH_PLACE
  },
  parse: parsePlaceInput,
  data: placeData,
  summary: (place: HygraphPlace) => toPlaceSummary(place),
  detail: toPlaceDetail,
  paths: (slug) => ['/', `/place/${slug}`]
})

export const pages = createResource({
  model: 'page',
  queries: {
    list: ADMIN_GET_PAGES,
    get: ADMIN_GET_PAGE,
    create: ADMIN_CREATE_PAGE,
    update: ADMIN_UPDATE_PAGE,
    delete: ADMIN_DELETE_PAGE,
    publish: ADMIN_PUBLISH_PAGE,
    unpublish: ADMIN_UNPUBLISH_PAGE
  },
  parse: parsePageInput,
  data: pageData,
  summary: (page: HygraphPage) => toPageSummary(page),
  detail: toPageDetail,
  paths: (slug) => [`/${slug}`]
})
