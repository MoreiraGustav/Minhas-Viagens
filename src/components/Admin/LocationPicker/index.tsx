// Carregado com next/dynamic (ssr: false) — o Leaflet depende de `window`
import { SyntheticEvent, useEffect, useState } from 'react'
import L from 'leaflet'
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents
} from 'react-leaflet'

import { Location } from '@/lib/admin/types'

import { Button, Field, Grid, Input, Muted } from '../ui'
import * as S from './styles'

type LocationPickerProps = {
  value: Location | null
  onChange: (location: Location) => void
}

type SearchResult = {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

const ICON_CDN = 'https://unpkg.com/leaflet@1.9.4/dist/images'
const markerIcon = L.icon({
  iconUrl: `${ICON_CDN}/marker-icon.png`,
  iconRetinaUrl: `${ICON_CDN}/marker-icon-2x.png`,
  shadowUrl: `${ICON_CDN}/marker-shadow.png`,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41]
})

const round = (value: number) => Math.round(value * 1e6) / 1e6

function ClickHandler({ onChange }: Pick<LocationPickerProps, 'onChange'>) {
  useMapEvents({
    click: ({ latlng }) =>
      onChange({ latitude: round(latlng.lat), longitude: round(latlng.lng) })
  })
  return null
}

// Centraliza o mapa quando a localização muda por fora (busca ou digitação)
function FollowLocation({ value }: { value: Location | null }) {
  const map = useMap()
  useEffect(() => {
    if (!value) return
    const target = L.latLng(value.latitude, value.longitude)
    // aproxima quando o ponto está fora da área visível ou o zoom está muito aberto
    if (map.getZoom() < 6 || !map.getBounds().pad(-0.2).contains(target)) {
      map.flyTo(target, Math.max(map.getZoom(), 10), { duration: 0.8 })
    }
  }, [map, value])
  return null
}

export default function LocationPicker({
  value,
  onChange
}: LocationPickerProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  async function search(event: SyntheticEvent) {
    event.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    setSearchError('')
    try {
      const params = new URLSearchParams({
        q: query,
        format: 'json',
        limit: '5'
      })
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`,
        {
          headers: { 'Accept-Language': 'pt-BR' }
        }
      )
      const data: SearchResult[] = await response.json()
      setResults(data)
      if (data.length === 0) setSearchError('Nenhum lugar encontrado.')
    } catch {
      setSearchError('Não foi possível buscar agora.')
    } finally {
      setSearching(false)
    }
  }

  function pick(result: SearchResult) {
    onChange({
      latitude: round(Number(result.lat)),
      longitude: round(Number(result.lon))
    })
    setResults([])
  }

  function updateCoordinate(field: keyof Location, raw: string) {
    const number = Number(raw.replace(',', '.'))
    if (raw.trim() === '' || !Number.isFinite(number)) return
    onChange({
      latitude: value?.latitude ?? 0,
      longitude: value?.longitude ?? 0,
      [field]: number
    })
  }

  return (
    <S.Wrapper>
      {/* div em vez de form: este componente fica dentro do formulário do local */}
      <S.SearchRow>
        <Input
          type="search"
          placeholder="Buscar lugar (ex.: Serrinha do Alambari)"
          aria-label="Buscar lugar no mapa"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && search(event)}
        />
        <Button
          type="button"
          $variant="secondary"
          onClick={search}
          disabled={searching}
        >
          {searching ? 'Buscando…' : 'Buscar'}
        </Button>
      </S.SearchRow>

      {results.length > 0 && (
        <S.Results>
          {results.map((result) => (
            <li key={result.place_id}>
              <button type="button" onClick={() => pick(result)}>
                {result.display_name}
              </button>
            </li>
          ))}
        </S.Results>
      )}
      {searchError && <Muted>{searchError}</Muted>}

      <S.MapBox>
        <MapContainer
          center={value ? [value.latitude, value.longitude] : [-15, -50]}
          zoom={value ? 8 : 3}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onChange={onChange} />
          <FollowLocation value={value} />
          {value && (
            <Marker
              position={[value.latitude, value.longitude]}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend: (event) => {
                  const { lat, lng } = (event.target as L.Marker).getLatLng()
                  onChange({ latitude: round(lat), longitude: round(lng) })
                }
              }}
            />
          )}
        </MapContainer>
      </S.MapBox>
      <Muted>
        Clique no mapa ou arraste o marcador para ajustar a posição.
      </Muted>

      <Grid>
        <Field>
          Latitude
          <Input
            key={`lat-${value?.latitude}`}
            inputMode="decimal"
            defaultValue={value?.latitude ?? ''}
            onBlur={(event) => updateCoordinate('latitude', event.target.value)}
          />
        </Field>
        <Field>
          Longitude
          <Input
            key={`lng-${value?.longitude}`}
            inputMode="decimal"
            defaultValue={value?.longitude ?? ''}
            onBlur={(event) =>
              updateCoordinate('longitude', event.target.value)
            }
          />
        </Field>
      </Grid>
    </S.Wrapper>
  )
}
