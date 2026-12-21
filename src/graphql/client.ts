import { GraphQLClient } from 'graphql-request'

const endpoint = process.env.GRAPHQL_HOST || ''

const token = process.env.GRAPHQL_TOKEN

const client = new GraphQLClient(endpoint, {
  headers: token ? { authorization: `Bearer ${token}` } : undefined
})

export default client
