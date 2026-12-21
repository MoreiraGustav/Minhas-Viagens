import { GraphQLClient } from 'graphql-request'

// Cliente com permissão de escrita. Só pode ser importado em código de
// servidor (API routes), nunca em componentes — o token não pode vazar.
export const endpoint = process.env.GRAPHQL_HOST || ''
export const mutationToken = process.env.GRAPHQL_MUTATION_TOKEN || ''

const adminClient = new GraphQLClient(endpoint, {
  headers: {
    authorization: `Bearer ${mutationToken}`
  }
})

export default adminClient
