import { gql } from 'graphql-request'

// O painel trabalha sempre no stage DRAFT (vê também o que não foi publicado).
// `documentInStages(PUBLISHED)` diz se existe versão publicada e se está em dia.

export const ADMIN_GET_PLACES = gql`
  query adminGetPlaces {
    places(first: 100, stage: DRAFT, orderBy: updatedAt_DESC) {
      id
      name
      slug
      updatedAt
      documentInStages(stages: [PUBLISHED]) {
        updatedAt
      }
    }
  }
`

export const ADMIN_GET_PLACE = gql`
  query adminGetPlace($id: ID!) {
    place(where: { id: $id }, stage: DRAFT) {
      id
      name
      slug
      updatedAt
      location {
        latitude
        longitude
      }
      description {
        raw
      }
      gallery {
        id
        url
        width
        height
        fileName
      }
      documentInStages(stages: [PUBLISHED]) {
        updatedAt
      }
    }
  }
`

export const ADMIN_CREATE_PLACE = gql`
  mutation adminCreatePlace($data: PlaceCreateInput!) {
    createPlace(data: $data) {
      id
      slug
    }
  }
`

export const ADMIN_UPDATE_PLACE = gql`
  mutation adminUpdatePlace($id: ID!, $data: PlaceUpdateInput!) {
    updatePlace(where: { id: $id }, data: $data) {
      id
      slug
    }
  }
`

export const ADMIN_DELETE_PLACE = gql`
  mutation adminDeletePlace($id: ID!) {
    deletePlace(where: { id: $id }) {
      id
      slug
    }
  }
`

export const ADMIN_PUBLISH_PLACE = gql`
  mutation adminPublishPlace($id: ID!) {
    publishPlace(where: { id: $id }, to: PUBLISHED) {
      id
    }
  }
`

export const ADMIN_UNPUBLISH_PLACE = gql`
  mutation adminUnpublishPlace($id: ID!) {
    unpublishPlace(where: { id: $id }, from: PUBLISHED) {
      id
    }
  }
`

export const ADMIN_GET_PAGES = gql`
  query adminGetPages {
    pages(first: 100, stage: DRAFT, orderBy: updatedAt_DESC) {
      id
      heading
      slug
      updatedAt
      documentInStages(stages: [PUBLISHED]) {
        updatedAt
      }
    }
  }
`

export const ADMIN_GET_PAGE = gql`
  query adminGetPage($id: ID!) {
    page(where: { id: $id }, stage: DRAFT) {
      id
      heading
      slug
      updatedAt
      body {
        raw
      }
      documentInStages(stages: [PUBLISHED]) {
        updatedAt
      }
    }
  }
`

export const ADMIN_CREATE_PAGE = gql`
  mutation adminCreatePage($data: PageCreateInput!) {
    createPage(data: $data) {
      id
      slug
    }
  }
`

export const ADMIN_UPDATE_PAGE = gql`
  mutation adminUpdatePage($id: ID!, $data: PageUpdateInput!) {
    updatePage(where: { id: $id }, data: $data) {
      id
      slug
    }
  }
`

export const ADMIN_DELETE_PAGE = gql`
  mutation adminDeletePage($id: ID!) {
    deletePage(where: { id: $id }) {
      id
      slug
    }
  }
`

export const ADMIN_PUBLISH_PAGE = gql`
  mutation adminPublishPage($id: ID!) {
    publishPage(where: { id: $id }, to: PUBLISHED) {
      id
    }
  }
`

export const ADMIN_UNPUBLISH_PAGE = gql`
  mutation adminUnpublishPage($id: ID!) {
    unpublishPage(where: { id: $id }, from: PUBLISHED) {
      id
    }
  }
`

// Sistema de assets atual do Hygraph: cria o asset e devolve dados de um
// POST pré-assinado para o navegador enviar o arquivo direto ao storage.
export const ADMIN_CREATE_ASSET = gql`
  mutation adminCreateAsset($fileName: String!) {
    createAsset(data: { fileName: $fileName }) {
      id
      upload {
        requestPostData {
          url
          date
          key
          signature
          algorithm
          policy
          credential
          securityToken
        }
      }
    }
  }
`

export const ADMIN_GET_ASSET_STATUS = gql`
  query adminGetAssetStatus($id: ID!) {
    asset(where: { id: $id }, stage: DRAFT) {
      id
      upload {
        status
        error {
          message
        }
      }
    }
  }
`

export const ADMIN_PUBLISH_ASSET = gql`
  mutation adminPublishAsset($id: ID!) {
    publishAsset(where: { id: $id }, to: PUBLISHED) {
      id
      url
      width
      height
      fileName
    }
  }
`
