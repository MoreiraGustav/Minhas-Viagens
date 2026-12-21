import { getStatus, parsePageInput, parsePlaceInput, placeData } from './server'
import { slugify } from './slug'

const validPlace = {
  name: 'Serrinha do Alambari',
  slug: 'serrinha-do-alambari',
  location: { latitude: -22.36, longitude: -44.55 },
  gallery: ['asset-1', 'asset-2'],
  publish: true
}

describe('admin server helpers', () => {
  it('slugifies names with accents', () => {
    expect(slugify('  São João del-Rei! ')).toBe('sao-joao-del-rei')
  })

  it('parses a valid place', () => {
    expect(parsePlaceInput(validPlace)).toEqual({
      ...validPlace,
      description: undefined
    })
  })

  it.each([
    ['slug inválido', { slug: 'Com Espaço' }],
    [
      'latitude fora do intervalo',
      { location: { latitude: 91, longitude: 0 } }
    ],
    ['galeria vazia', { gallery: [] }],
    ['nome vazio', { name: '  ' }]
  ])('rejects %s', (_, override) => {
    expect(() => parsePlaceInput({ ...validPlace, ...override })).toThrow()
  })

  it('only sends the description when it was provided', () => {
    const input = parsePlaceInput(validPlace)
    expect(placeData(input, 'update')).not.toHaveProperty('description')

    const withText = placeData({ ...input, description: 'Olá' }, 'update')
    expect(withText.description).toEqual({
      children: [{ type: 'paragraph', children: [{ text: 'Olá' }] }]
    })
    expect(withText.gallery).toEqual({
      set: [{ id: 'asset-1' }, { id: 'asset-2' }]
    })

    expect(placeData({ ...input, description: '  ' }, 'create')).toMatchObject({
      description: null,
      gallery: { connect: [{ id: 'asset-1' }, { id: 'asset-2' }] }
    })
  })

  it('requires page body on create but not on update', () => {
    const page = { heading: 'Sobre', slug: 'about' }
    expect(() => parsePageInput(page, 'create')).toThrow()
    expect(parsePageInput(page, 'update').body).toBeUndefined()
  })

  it('computes the publish status', () => {
    const updatedAt = '2026-01-02T00:00:00Z'
    expect(getStatus({ updatedAt, documentInStages: [] })).toBe('draft')
    expect(getStatus({ updatedAt, documentInStages: [{ updatedAt }] })).toBe(
      'published'
    )
    expect(
      getStatus({
        updatedAt,
        documentInStages: [{ updatedAt: '2026-01-01T00:00:00Z' }]
      })
    ).toBe('changed')
  })
})
