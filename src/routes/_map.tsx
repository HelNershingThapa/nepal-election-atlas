import {
  createFileRoute,
  stripSearchParams,
  useLocation,
  useNavigate,
  useParams,
} from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import Map, { Layer, Source } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import bbox from '@turf/bbox'
import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { isElectoralSystem } from '@/domain/insights'
import { Label } from '@/components/ui/label'
import { NEPAL_BOUNDS } from '@/data/constants'
import {
  constituenciesBorderLayer,
  constituencyLabelLayer,
  districtLabelLayer,
  districtsBorderLayer,
  districtsLayer,
  getConstituenciesLayer,
  getPartySymbolLayer,
  getWinningSymbolCodes,
  provinceLabelLayer,
  provincesBorderLayer,
  provincesLayer,
} from '@/data/layers'
import { Checkbox } from '@/components/ui/checkbox'
import { HoverPopup } from '@/components/hover-popup'
import chuchheGeojson from '@/data/chucche.json'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getConstituencyFPTPInsights,
  getDistrictFPTPHoverInsights,
} from '@/utils/election-insights'
import { registerPMTiles } from '@/lib/pmtiles'
import { Legend } from '@/components/legend'
import {
  LATEST_YEAR,
  MAP_YEARS,
  getElection,
  isMapYear,
} from '@/domain/elections'
import { Search } from '@/components/search'
import { useIsMobile } from '@/hooks/use-mobile'
import { Icons } from '@/components/icons'
import { getDistrictName } from '@/utils/miscellaneous'
import { InsightsPanel } from '@/components/insights-panel'
import type { ElectoralSystem } from '@/domain/insights'
import type { CheckedState } from '@radix-ui/react-checkbox'
import type { ColorMode } from '@/types/demography'
import type { HoverInfo } from '@/components/hover-popup'
import type {
  MapGeoJSONFeature,
  MapLayerMouseEvent,
  MapRef,
} from 'react-map-gl/maplibre'

setWorkerUrl(workerUrl)

type SearchParams = {
  colorMode: ColorMode
}

export const Route = createFileRoute('/_map')({
  component: MapLayout,
  validateSearch: (search: Record<string, unknown>): SearchParams => {
    return {
      colorMode: (search.colorMode as ColorMode) || 'party',
    }
  },
  search: {
    // This otherwise fallback colorMode will be displayed when the page is loaded
    middlewares: [stripSearchParams({ colorMode: 'party' })],
  },
})

function MapLayout() {
  const location = useLocation()
  const mapRef = useRef<MapRef>(null)
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const { mode: modeParam, year: yearParam } = useParams({ strict: false })
  const mode: ElectoralSystem = isElectoralSystem(modeParam)
    ? modeParam
    : 'fptp'
  // Child routes redirect bad years; this only guards the render before that.
  const year = isMapYear(yearParam) ? Number(yearParam) : LATEST_YEAR
  const { colorMode } = Route.useSearch()
  const election = getElection(year)
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null)

  const [hoveredFeature, setHoveredFeature] =
    useState<MapGeoJSONFeature | null>(null)
  const [showPartySymbols, setShowPartySymbols] = useState<CheckedState>(false)
  const [showLabels, setShowLabels] = useState<CheckedState>(true)
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null)

  const adminLevel = location.pathname.includes('/district/')
    ? 'district'
    : 'constituency'

  const loadWinningPartiesSymbol = useCallback(async () => {
    if (!mapRef.current) return
    // Load only symbols that haven't been loaded yet
    for (const symbolId of getWinningSymbolCodes(year)) {
      if (!mapRef.current.hasImage(`symbol-${symbolId}`)) {
        try {
          const loadedImage = await mapRef.current.loadImage(
            `/election/Images/symbol-hor-pa/${symbolId}.jpg`,
          )
          mapRef.current.addImage(`symbol-${symbolId}`, loadedImage.data)
        } catch (error) {
          console.warn(`Failed to load symbol ${symbolId}:`, error)
        }
      }
    }
  }, [year])

  useEffect(() => {
    registerPMTiles()
  }, [])

  useEffect(() => {
    if (showPartySymbols) loadWinningPartiesSymbol()
  }, [showPartySymbols, loadWinningPartiesSymbol])

  const onClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0]

    if (feature) {
      switch (feature.source) {
        case 'provinces':
          setSelectedProvinceCode(Number(feature.id))
          break
        case 'districts': {
          const districtName = getDistrictName(feature.properties.DCODE)
          navigate({
            to: '/$mode/$year/district/$slug',
            params: (prev) => ({
              ...prev,
              slug: districtName,
            }),
          })
          break
        }
        case 'constituencies': {
          if (feature.properties.Constituency === 100) return
          const constituencyBbox = bbox(feature)
          const districtName = getDistrictName(feature.properties.DCODE)
          const constituencyName = `${districtName}-${feature.properties.Constituency}`
          navigate({
            to: '/$mode/$year/constituency/$slug',
            params: (prev) => ({
              ...prev,
              slug: constituencyName,
            }),
            state: {
              constituencyBbox,
            },
          })
          break
        }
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

      if (feature.properties.Constituency === 100) {
        setHoverInfo(null)
        return
      }

      switch (feature.source) {
        case 'provinces':
          featureName =
            feature.properties.STATE_NAME ||
            `Province ${feature.properties.STATE_C}`
          featureType = 'Province'
          break
        case 'districts': {
          featureName =
            feature.properties.DISTRICT ||
            `District ${feature.properties.DCODE}`
          featureType = 'District'
          const districtCandidates = election.byDistrict.get(
            feature.properties.DCODE,
          )
          const districtInsights = getDistrictFPTPHoverInsights(
            districtCandidates || [],
          )
          setHoverInfo({
            featureName,
            featureType,
            districtInsights,
          })
          return
        }
        case 'constituencies': {
          featureName =
            feature.properties.Constituency ||
            `Constituency ${feature.properties.Constituency_ID}`
          featureType = 'Constituency'
          const candidates =
            election.byConstituency.get(
              `${feature.properties.DCODE}-${feature.properties.Constituency}`,
            ) || []
          insights = getConstituencyFPTPInsights([...candidates])
          break
        }
      }
      setHoverInfo({
        featureName,
        featureType,
        insights,
      })
    },
    [election, hoveredFeature],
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

  const handleColorModeChange = (newColorMode: ColorMode) => {
    navigate({
      to: location.pathname,
      search: {
        colorMode: newColorMode,
      },
    })
  }

  const handleModeChange = (newMode: 'fptp' | 'pr') => {
    navigate({
      to: location.pathname.replace(`/${mode}/`, `/${newMode}/`),
      search: { colorMode },
    })
  }

  const handleYearChange = (newYear: string) => {
    navigate({
      to: location.pathname.replace(`/${year}/`, `/${newYear}/`),
      search: { colorMode },
    })
  }

  const renderControls = () => (
    <>
      <div className="flex flex-col gap-2">
        <Label>Election</Label>
        <Select value={String(year)} onValueChange={handleYearChange}>
          <SelectTrigger className="w-28">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            {MAP_YEARS.map((mapYear) => (
              <SelectItem key={mapYear} value={String(mapYear)}>
                {mapYear}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Electoral System</Label>
        <Select value={mode} onValueChange={handleModeChange}>
          <SelectTrigger className="w-45">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="fptp">FPTP</SelectItem>
            <SelectItem value="pr">Proportional</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {adminLevel === 'constituency' && (
        <div className="flex flex-col gap-2">
          <Label>Map Color Mode</Label>
          <Select
            value={colorMode}
            onValueChange={(newColorMode) =>
              handleColorModeChange(newColorMode as ColorMode)
            }
          >
            <SelectTrigger className="w-45">
              <SelectValue placeholder="Map Color Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="party">
                {mode === 'pr' ? 'Dominant Party' : 'Winning Party'}
              </SelectItem>
              <SelectItem value="margin" disabled={mode === 'pr'}>
                Victory Margin
              </SelectItem>
              {/* <SelectItem value="turnout" disabled>
              Voters Turnout
            </SelectItem> */}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex flex-col gap-2">
        {adminLevel === 'constituency' &&
          mode === 'fptp' &&
          colorMode === 'party' && (
            <div className="flex gap-1.5 items-center">
              <Checkbox
                id="show-party-symbols-checkbox"
                name="show-party-symbols-checkbox"
                checked={showPartySymbols}
                onCheckedChange={(newChecked) => {
                  setShowPartySymbols(newChecked)
                }}
              />
              <Label htmlFor="show-party-symbols-checkbox">
                Show party symbols
              </Label>
            </div>
          )}
        <div className="flex gap-1.5 items-center">
          <Checkbox
            id="show-labels-checkbox"
            name="show-labels-checkbox"
            checked={showLabels}
            onCheckedChange={(newChecked) => {
              setShowLabels(newChecked)
            }}
          />
          <Label htmlFor="show-labels-checkbox">Show labels</Label>
        </div>
      </div>
    </>
  )

  return (
    <div className="h-dvh w-screen flex flex-col relative">
      <div className="border px-4 py-2 z-50">
        <div className="flex gap-3 md:gap-6 items-center flex-wrap">
          <div className="relative hidden md:block">
            <Icons.logo className="h-8 w-auto" />
            <span className="absolute -bottom-3 right-0 text-[8px] text-muted-foreground font-light uppercase">
              beta
            </span>
          </div>
          <Search sidebarContent={renderControls()} />
          {!isMobile && renderControls()}
        </div>
      </div>
      <div className="flex-1">
        <Map
          ref={mapRef}
          initialViewState={{
            bounds: NEPAL_BOUNDS,
            fitBoundsOptions: { padding: 40 },
          }}
          interactiveLayerIds={['provinces', 'districts', 'constituencies']}
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
          onClick={onClick}
          onLoad={() => {
            if (showPartySymbols) loadWinningPartiesSymbol()
          }}
        >
          <Source id="chuchhe" type="geojson" data={chuchheGeojson}>
            <Layer
              id="chuchhe-layer"
              type="fill"
              paint={{
                'fill-color': '#94a3b8',
                'fill-opacity': 0.5,
              }}
            />
            <Layer
              id="chuchhe-border"
              type="line"
              source="chuchhe"
              paint={{
                'line-color': '#f5f5f5',
              }}
            />
          </Source>
          {/* <Source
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
            {showLabels && (
              <Layer
                {...provinceLabelLayer}
                source-layer="provinces"
                filter={['!=', ['get', 'STATE_C'], selectedProvinceCode]}
              />
            )}
          </Source> */}
          {adminLevel === 'district' && (
            <Source
              id="districts"
              type="vector"
              url="pmtiles:///tiles/nepal_admin.pmtiles"
              promoteId={'DCODE'}
            >
              <Layer {...districtsLayer} source-layer="districts" />
              <Layer {...districtsBorderLayer} source-layer="districts" />
              {showLabels && (
                <Layer {...districtLabelLayer} source-layer="districts" />
              )}
            </Source>
          )}
          {adminLevel === 'constituency' && (
            <Source
              id="constituencies"
              type="vector"
              url="pmtiles:///tiles/nepal_admin.pmtiles"
              promoteId={'constituency_id'}
            >
              <Layer
                {...getConstituenciesLayer(colorMode, year, mode)}
                source-layer="constituencies"
              />
              <Layer
                {...constituenciesBorderLayer}
                source-layer="constituencies"
                filter={['!=', ['get', 'Constituency'], 100]}
              />
              {showLabels && (
                <Layer
                  {...constituencyLabelLayer}
                  source-layer="constituencies"
                  filter={['!=', ['get', 'Constituency'], 100]}
                />
              )}
              {showPartySymbols && (
                <Layer
                  {...getPartySymbolLayer(year)}
                  source-layer="constituencies"
                  filter={['!=', ['get', 'Constituency'], 100]}
                />
              )}
            </Source>
          )}
          {!isMobile && <HoverPopup hoverInfo={hoverInfo} />}
          <InsightsPanel />
        </Map>
      </div>
      <Legend colorMode={colorMode} year={year} system={mode} />
    </div>
  )
}
