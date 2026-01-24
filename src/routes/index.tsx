import { createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import Map, { Layer, Source } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useQuery } from '@tanstack/react-query'
import bbox from '@turf/bbox'
import type {
  MapGeoJSONFeature,
  MapLayerMouseEvent,
  MapRef,
} from 'react-map-gl/maplibre'
import constituencies from '@/data/constituencies.json'
import { NEPAL_BOUNDS } from '@/data/constants'
import {
  constituenciesLayer,
  constituencyLabelLayer,
  districtLabelLayer,
  districtsLayer,
  provinceLabelLayer,
  provincesLayer,
} from '@/data/layers'
import { provinceDetailsQueryOptions } from '@/query-options/geojson'
import provinces from '@/data/provinces.json'
import previousResults from '@/data/previous-results.json'
import { Candidates } from '@/components/constituency-sheet'
import { DistrictSheet } from '@/components/district-sheet'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const mapRef = useRef<MapRef>(null)

  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null)
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<
    number | null
  >(null)
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null)
  const [selectedConstituencyCode, setSelectedConstituencyCode] = useState<
    number | null
  >(null)
  const [hoveredFeature, setHoveredFeature] =
    useState<MapGeoJSONFeature | null>(null)

  const { data: districts } = useQuery(
    provinceDetailsQueryOptions(selectedProvinceCode),
  )

  const onClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0]

    if (feature) {
      // calculate the bounding box of the feature
      const [minLng, minLat, maxLng, maxLat] = bbox(feature)
      switch (feature.source) {
        case 'provinces':
          setSelectedProvinceCode(Number(feature.id))
          setSelectedConstituencyCode(null)
          break
        case 'districts':
          setSelectedDistrictCode(Number(feature.id))
          setSelectedDistrict(
            (feature.properties.DISTRICT as string).toUpperCase(),
          )
          setSelectedConstituencyCode(null)
          break
        case 'constituencies':
          setSelectedConstituencyCode(feature.id)
          break
      }
      if (feature.source !== 'provinces') {
        mapRef.current?.setPadding({
          right: 400,
        })
      } else {
        mapRef.current?.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          { padding: 40, duration: 1000 },
        )
      }
    }
  }

  const onMouseMove = (e: MapLayerMouseEvent) => {
    const feature = e.features?.[0]
    if (feature) {
      if (hoveredFeature) {
        mapRef.current?.setFeatureState(
          { source: hoveredFeature.source, id: hoveredFeature.id },
          { hover: false },
        )
      }
      setHoveredFeature(feature)
      mapRef.current?.setFeatureState(
        { source: feature.source, id: feature.id },
        { hover: true },
      )
    }
  }

  const onMouseLeave = (e: MapLayerMouseEvent) => {
    const feature = e.features?.[0]
    if (feature) {
      mapRef.current?.setFeatureState(
        { source: feature.source, id: feature.id },
        { hover: false },
      )
    }
    setHoveredFeature(null)
  }

  const candidates =
    selectedConstituencyCode !== null
      ? previousResults.filter(
          (candidate) =>
            Number(candidate.SCConstID) === selectedConstituencyCode &&
            candidate.DistrictCd === selectedDistrictCode,
        )
      : []

  return (
    <div className="h-screen w-screen relative">
      <Map
        ref={mapRef}
        initialViewState={{
          bounds: NEPAL_BOUNDS,
        }}
        maxBounds={NEPAL_BOUNDS}
        interactiveLayerIds={[
          'provinces',
          'districts',
          'municipalities',
          'constituencies',
        ]}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        onClick={onClick}
      >
        <Source
          id="provinces"
          type="geojson"
          data={provinces}
          promoteId="STATE_C"
        >
          <Layer
            {...provincesLayer}
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...provinceLabelLayer}
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
        </Source>
        {districts && (
          <Source
            id="districts"
            type="geojson"
            data={districts}
            promoteId={'DCODE'}
          >
            <Layer
              {...districtsLayer}
              filter={['!=', ['get', 'DCODE'], selectedDistrictCode]}
            />
            <Layer
              {...districtLabelLayer}
              filter={['!=', ['get', 'DCODE'], selectedDistrictCode]}
            />
          </Source>
        )}
        {selectedDistrict && (
          <Source
            id="constituencies"
            type="geojson"
            data={constituencies}
            promoteId={'Constituency'}
          >
            <Layer
              {...constituenciesLayer}
              filter={
                selectedDistrict
                  ? ['==', ['get', 'DISTRICT'], selectedDistrict]
                  : undefined
              }
            />
            <Layer
              {...constituencyLabelLayer}
              filter={
                selectedDistrict
                  ? ['==', ['get', 'DISTRICT'], selectedDistrict]
                  : undefined
              }
            />
          </Source>
        )}
      </Map>
      {selectedConstituencyCode && <Candidates candidates={candidates} />}
      {selectedDistrictCode && (
        <DistrictSheet districtCode={selectedDistrictCode || 0} />
      )}
    </div>
  )
}
