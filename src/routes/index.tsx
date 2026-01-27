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
import type { HoverInfo } from '@/components/hover-popup'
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
import previousResults from '@/data/previous-results.json'
import { Candidates } from '@/components/constituency-sheet'
import { DistrictSheet } from '@/components/district-sheet'
import { HoverPopup } from '@/components/hover-popup'
import {
  getConstituencyInsights,
  getDistrictInsights,
} from '@/utils/election-insights'
import { registerPMTiles } from '@/lib/pmtiles'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const mapRef = useRef<MapRef>(null)
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null)
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<
    number | null
  >(null)
  const [selectedConstituencyCode, setSelectedConstituencyCode] = useState<
    string | null
  >(null)
  const [hoveredFeature, setHoveredFeature] =
    useState<MapGeoJSONFeature | null>(null)
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null)

  const loadSymbolsForDistrict = useCallback(async (districtCode: number) => {
    if (!mapRef.current) return
    // Get symbol IDs of winner parties in the selected district
    const symbolIds = previousResults
      .filter(
        (candidate) =>
          candidate.DistrictCd === districtCode &&
          candidate.Remarks === 'Elected',
      )
      .map((candidate) => candidate.SymbolID)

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
  }, [])

  useEffect(() => {
    if (selectedDistrictCode) {
      loadSymbolsForDistrict(selectedDistrictCode)
    }
  }, [selectedDistrictCode, loadSymbolsForDistrict])

  useEffect(() => {
    registerPMTiles()
  }, [])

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
          setSelectedConstituencyCode(feature.id as string)
          break
      }
      if (feature.source !== 'provinces') {
        mapRef.current?.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          {
            padding: { left: 200, top: 200, bottom: 200, right: 400 },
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

  const onMouseMove = useCallback(
    (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0]
      if (!feature) return

      // Clear previous hover state
      if (hoveredFeature) {
        mapRef.current?.setFeatureState(
          {
            source: hoveredFeature.source,
            id: hoveredFeature.id,
            sourceLayer: hoveredFeature.sourceLayer,
          },
          { hover: false },
        )
      }

      // Set new hover state
      setHoveredFeature(feature)
      mapRef.current?.setFeatureState(
        {
          source: feature.source,
          id: feature.id,
          sourceLayer: feature.sourceLayer,
        },
        { hover: true },
      )

      // Calculate popup content based on feature type
      let featureName = ''
      let featureType = ''
      let insights: any = null

      switch (feature.source) {
        case 'provinces':
          featureName =
            feature.properties.STATE_NAME ||
            `Province ${feature.properties.STATE_C}`
          featureType = 'Province'
          break
        case 'districts':
          featureName =
            feature.properties.DISTRICT ||
            `District ${feature.properties.DCODE}`
          featureType = 'District'
          insights = getDistrictInsights(Number(feature.properties.DCODE))
          break
        case 'constituencies':
          featureName =
            feature.properties.Constituency ||
            `Constituency ${feature.properties.Constituency_ID}`
          featureType = 'Constituency'
          insights = getConstituencyInsights(
            Number(feature.properties.DCODE),
            feature.properties.Constituency_ID?.toString() ||
              feature.properties.Constituency?.toString() ||
              '0',
          )
          break
      }

      setHoverInfo({
        longitude: e.lngLat.lng,
        latitude: e.lngLat.lat,
        featureName,
        featureType,
        insights,
      })
    },
    [hoveredFeature],
  )

  const onMouseLeave = useCallback(() => {
    // Clear hover state and popup when leaving the map
    if (hoveredFeature) {
      mapRef.current?.setFeatureState(
        {
          source: hoveredFeature.source,
          id: hoveredFeature.id,
          sourceLayer: hoveredFeature.sourceLayer,
        },
        { hover: false },
      )
      setHoveredFeature(null)
    }
    setHoverInfo(null)
  }, [hoveredFeature])

  const candidates =
    selectedConstituencyCode !== null
      ? previousResults.filter(
          (candidate) =>
            candidate.DistrictCd === selectedDistrictCode &&
            candidate.SCConstID === selectedConstituencyCode.split('-')[1],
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
          type="vector"
          url="pmtiles:///tiles/nepal_admin.pmtiles"
          promoteId="STATE_C"
        >
          <Layer
            {...provincesLayer}
            source-layer="provinces"
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...provincesBorderLayer}
            source-layer="provinces"
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...provinceLabelLayer}
            source-layer="provinces"
            filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
          />
        </Source>
        <Source
          id="districts"
          type="vector"
          url="pmtiles:///tiles/nepal_admin.pmtiles"
          promoteId={'DCODE'}
        >
          <Layer
            {...districtsLayer}
            source-layer="districts"
            filter={['==', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...districtsBorderLayer}
            source-layer="districts"
            filter={['==', ['get', 'STATE_C'], selectedProvinceCode]}
          />
          <Layer
            {...districtLabelLayer}
            source-layer="districts"
            filter={['==', ['get', 'STATE_C'], selectedProvinceCode]}
          />
        </Source>
        <Source
          id="constituencies"
          type="vector"
          url="pmtiles:///tiles/nepal_admin.pmtiles"
          promoteId={'constituency_id'}
        >
          <Layer
            {...constituenciesLayer}
            source-layer="constituencies"
            filter={['==', ['get', 'DCODE'], selectedDistrictCode]}
          />
          <Layer
            {...constituenciesBorderLayer}
            source-layer="constituencies"
            filter={['==', ['get', 'DCODE'], selectedDistrictCode]}
          />
          <Layer
            {...constituencyLabelLayer}
            source-layer="constituencies"
            filter={['==', ['get', 'DCODE'], selectedDistrictCode]}
          />
          <Layer
            {...dominantPartyLayer}
            source-layer="constituencies"
            filter={['==', ['get', 'DCODE'], selectedDistrictCode]}
          />
        </Source>
        <HoverPopup hoverInfo={hoverInfo} />
      </Map>
      {selectedConstituencyCode && <Candidates candidates={candidates} />}
      {selectedDistrictCode && (
        <DistrictSheet districtCode={selectedDistrictCode || 0} />
      )}
    </div>
  )
}
