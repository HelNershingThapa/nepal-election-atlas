import Map, { Layer, Marker, Popup, Source } from 'react-map-gl/maplibre'
import bbox from '@turf/bbox'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { Icons } from '@/components/icons'
import {
  constituenciesBorderLayer,
  constituencyLabelLayer,
} from '@/data/layers'
import { NEPAL_BOUNDS } from '@/data/constants'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/use-mobile'
import type { FillLayerSpecification, MapRef } from 'react-map-gl/maplibre'

export const ConstituencyMinimap = ({
  districtId,
  constituencyNumber,
  navBbox,
}: {
  districtId: number
  constituencyNumber: number
  navBbox?: [[number, number], [number, number]]
}) => {
  const mapRef = useRef<MapRef>(null)
  const constituencyKey = `${districtId}-${constituencyNumber}`
  const [popupInfo, setPopupInfo] = useState<PollingBooth | null>(null)
  const isMobile = useIsMobile()

  const { data: booths } = useQuery({
    queryKey: ['constituency-booths', constituencyKey],
    queryFn: async () => {
      const res = await fetch(
        `https://election2082.baato.io/api/v1/pollingbooths?districtId=${districtId}&constituency=${constituencyNumber}`,
      )
      if (!res.ok) throw new Error('Failed to fetch booths data')
      return (await res.json()).data as Promise<Array<PollingBooth>>
    },
    staleTime: Infinity,
  })

  const fitBoundsToConstituency = useCallback(() => {
    if (navBbox) {
      // If constituency detail page was navigated from map with navBbox, use that
      mapRef.current?.fitBounds(navBbox, {
        duration: 400,
        padding: 50,
      })
      return
    }
    // Otherwise, calculate fit bounds based on constituency feature
    // This usually gets calculated on direct links
    const constituencyFeature = mapRef.current?.querySourceFeatures(
      'constituencies',
      {
        sourceLayer: 'constituencies',
        filter: ['==', ['get', 'constituency_id'], constituencyKey],
      },
    )

    if (!constituencyFeature || constituencyFeature.length === 0) return
    // If multiple features constituencies, merge their bounding boxes
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity
    for (const feature of constituencyFeature) {
      const b = bbox(feature)
      if (b[0] < minX) minX = b[0]
      if (b[1] < minY) minY = b[1]
      if (b[2] > maxX) maxX = b[2]
      if (b[3] > maxY) maxY = b[3]
    }
    mapRef.current?.fitBounds(
      [
        [minX, minY],
        [maxX, maxY],
      ],
      {
        duration: 400,
        padding: 50,
      },
    )
  }, [constituencyKey, navBbox])

  useEffect(() => {
    fitBoundsToConstituency()
  }, [districtId, constituencyNumber, fitBoundsToConstituency])

  return (
    <div className="w-full aspect-square rounded relative overflow-hidden border pointer-events-none md:pointer-events-auto">
      <Map
        ref={mapRef}
        initialViewState={{
          bounds: NEPAL_BOUNDS,
          fitBoundsOptions: { padding: 40 },
        }}
        onLoad={fitBoundsToConstituency}
        attributionControl={false}
        interactive={!isMobile}
      >
        <Source
          id="constituencies"
          type="vector"
          url="pmtiles:///tiles/nepal_admin.pmtiles"
          promoteId="constituency_id"
        >
          <Layer
            {...layer}
            source-layer="constituencies"
            filter={['==', ['get', 'constituency_id'], constituencyKey]}
          />
          <Layer
            {...constituenciesBorderLayer}
            source-layer="constituencies"
            filter={['!=', ['get', 'Constituency'], 100]}
          />
          <Layer
            {...constituencyLabelLayer}
            source-layer="constituencies"
            filter={['!=', ['get', 'Constituency'], 100]}
          />
        </Source>
        {booths?.map((b) => {
          const isSelected = popupInfo?.reg_centreId === b.reg_centreId
          return (
            <Marker
              key={b.reg_centreId}
              latitude={b.lat}
              longitude={b.lng}
              onClick={() => setPopupInfo(b)}
              className="hover:cursor-pointer pointer-events-auto"
            >
              <div
                className={cn(
                  'flex items-center size-4.5 justify-center bg-background border-2 border-gray-500 rounded-full shadow',
                  isSelected && 'border-blue-500 border-3 size-6',
                )}
              >
                <Icons.icon
                  className={cn(
                    'size-3 text-red-600 stroke-white stroke-1',
                    isSelected && 'size-4',
                  )}
                />
              </div>
            </Marker>
          )
        })}
        {popupInfo && (
          <Popup
            longitude={popupInfo.lng}
            latitude={popupInfo.lat}
            offset={[0, -15]}
            closeButton={true}
            closeOnClick={false}
            className="election-popup"
          >
            <div className="bg-white w-70 rounded-xl shadow-xl border border-gray-200 p-3 text-sm relative">
              <Button
                onClick={() => setPopupInfo(null)}
                variant="ghost"
                className="absolute right-1 top-1 rounded-full size-4 has-[>svg]:px-0 py-0 p-0"
              >
                <X className="size-3" />
              </Button>
              <div className="font-semibold text-gray-900">
                {popupInfo.reg_centreName}
              </div>
              <div className="mt-1 text-xs text-gray-500">
                Ward {popupInfo.wardName} • {popupInfo.vdcMunName} •{' '}
                {popupInfo.districtName}
              </div>
            </div>
          </Popup>
        )}
      </Map>
      {booths?.length && (
        <div className="absolute italic bottom-0 w-full bg-background/90 text-[10px] text-muted-foreground border-t border-gray-200 text-end pr-1">
          {booths.length} booths
        </div>
      )}
    </div>
  )
}

type PollingBooth = {
  reg_centreId: string
  reg_centreName: string
  stateId: string
  stateName: string
  districtId: string
  districtName: string
  vdcMunId: string
  vdcMunName: string
  wardId: string
  wardName: string
  constituency: string
  lat: number
  lng: number
}

const layer: FillLayerSpecification = {
  id: 'constituencies',
  type: 'fill',
  source: 'constituencies',
  layout: {},
  paint: {
    'fill-color': '#3b82f6',
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      1,
      0.5,
    ],
  },
}
