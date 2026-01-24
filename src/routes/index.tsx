import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import Map, { Layer, Source } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import bbox from '@turf/bbox'
import type {
  MapGeoJSONFeature,
  MapLayerMouseEvent,
  MapRef,
} from 'react-map-gl/maplibre'
import constituenciesRaw from '@/data/constituencies.json'
import { NEPAL_BOUNDS } from '@/data/constants'
import {
  constituenciesBorderLayer,
  constituenciesLayer,
  constituencyLabelLayer,
  districtLabelLayer,
  districtsBorderLayer,
  districtsLayer,
  dominantPartyLayer,
  provinceLabelLayer,
  provincesBorderLayer,
  provincesLayer,
} from '@/data/layers'
import provinces from '@/data/provinces.json'
import previousResults from '@/data/previous-results.json'
import districts from '@/data/districts.json'
import { Candidates } from '@/components/constituency-sheet'
import { DistrictSheet } from '@/components/district-sheet'
import { addDominantPartyToConstituencies } from '@/utils/dominant-party'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const mapRef = useRef<MapRef>(null)
  const constituencies = addDominantPartyToConstituencies(constituenciesRaw)

  const loadSymbolsForDistrict = useCallback(
    async (districtCode: number) => {
      if (!mapRef.current) return

      // Get unique symbol IDs for constituencies in this district
      const districtConstituencies = constituencies.features.filter(
        (feature: any) => feature.properties.DCODE === districtCode,
      )

      const symbolIds = new Set<string>(
        districtConstituencies
          .map((feature: any) => feature.properties.dominantPartySymbolID)
          .filter((symbolId: number | null) => symbolId !== null)
          .map((symbolId: number) => symbolId.toString()),
      )

      // Load only symbols that haven't been loaded yet
      for (const symbolId of symbolIds) {
        if (!mapRef.current.hasImage(`symbol-${symbolId}`)) {
          try {
            const loadedImage = await mapRef.current.loadImage(
              `/election/Images/Symbols/${symbolId}.jpg`,
            )
            mapRef.current.addImage(`symbol-${symbolId}`, loadedImage.data)
          } catch (error) {
            console.warn(`Failed to load symbol ${symbolId}:`, error)
          }
        }
      }
    },
    [constituencies],
  )

  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null)
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<
    number | null
  >(null)
  const [selectedConstituencyCode, setSelectedConstituencyCode] = useState<
    number | null
  >(null)
  const [hoveredFeature, setHoveredFeature] =
    useState<MapGeoJSONFeature | null>(null)

  // Load symbols when a district is selected
  useEffect(() => {
    if (selectedDistrictCode) {
      loadSymbolsForDistrict(selectedDistrictCode)
    }
  }, [selectedDistrictCode, loadSymbolsForDistrict])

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
          setSelectedConstituencyCode(null)
          break
        case 'constituencies':
          setSelectedConstituencyCode(Number(feature.id))
          break
      }
      if (feature.source !== 'provinces') {
        mapRef.current?.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          {
            padding: { left: 69, top: 69, bottom: 69, right: 400 },
            duration: 1000,
          },
        )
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
            candidate.DistrictCd === selectedDistrictCode &&
            Number(candidate.SCConstID) === selectedConstituencyCode,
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
        interactiveLayerIds={['provinces', 'districts', 'constituencies']}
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
            {...provincesBorderLayer}
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...provinceLabelLayer}
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
        </Source>
        <Source
          id="districts"
          type="geojson"
          data={districts}
          promoteId={'DCODE'}
        >
          <Layer
            {...districtsLayer}
            filter={['==', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...districtsBorderLayer}
            filter={['==', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...districtLabelLayer}
            filter={['==', ['get', 'STATE_C'], selectedProvinceCode]}
          />
        </Source>
        {selectedDistrictCode && (
          <>
            <Source
              id="constituencies"
              type="geojson"
              data={constituencies}
              promoteId={'Constituency'}
            >
              <Layer
                {...constituenciesLayer}
                filter={
                  selectedDistrictCode
                    ? ['==', ['get', 'DCODE'], selectedDistrictCode]
                    : undefined
                }
              />
              <Layer
                {...constituenciesBorderLayer}
                filter={
                  selectedDistrictCode
                    ? ['==', ['get', 'DCODE'], selectedDistrictCode]
                    : undefined
                }
              />
              <Layer
                {...constituencyLabelLayer}
                filter={
                  selectedDistrictCode
                    ? ['==', ['get', 'DCODE'], selectedDistrictCode]
                    : undefined
                }
              />
              <Layer
                {...dominantPartyLayer}
                filter={
                  selectedDistrictCode
                    ? ['==', ['get', 'DCODE'], selectedDistrictCode]
                    : undefined
                }
              />
            </Source>
          </>
        )}
      </Map>
      {selectedConstituencyCode && <Candidates candidates={candidates} />}
      {selectedDistrictCode && (
        <DistrictSheet districtCode={selectedDistrictCode || 0} />
      )}
    </div>
  )
}
