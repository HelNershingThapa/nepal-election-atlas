import {
  createFileRoute,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Drawer } from 'vaul'
import bbox from '@turf/bbox'
import { useMap } from 'react-map-gl/maplibre'
import { Candidacies } from '@/components/candidacies'
import { TopVotesChart } from '@/components/votes-count-chart'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'
import { WinningMargin } from '@/components/winning-margin'
import { Demographics } from '@/components/demography'
import { computeMarginPercentiles } from '@/utils/elections/insights'
import {
  ELECTION_2074,
  ELECTION_2079,
  ELECTION_2082,
  PARTIES_2079,
} from '@/domain/elections'
import { getAgeDemography, getGenderDemography } from '@/utils/demography'
import { ProportionalRepresentation } from '@/components/proportional-representation'
import { HistoricalContext } from '@/components/historical-context'
import { ConstituencyMinimap } from '@/components/constituency-minimap'

export const Route = createFileRoute('/_map/$districtId/$constituencyId')({
  params: {
    parse: ({ districtId, constituencyId }) => ({
      districtId: Number(districtId),
      constituencyId: Number(constituencyId),
    }),
  },
  loader: ({ params }) => {
    const constituencyKey = `${params.districtId}-${params.constituencyId}`
    const constituencyPercentiles = computeMarginPercentiles(
      ELECTION_2079.byConstituency,
    )

    return {
      candidates79: ELECTION_2079.byConstituency.get(constituencyKey) ?? [],
      candidates82: ELECTION_2082.byConstituency.get(constituencyKey) ?? [],
      candidates74: ELECTION_2074.byConstituency.get(constituencyKey) ?? [],
      constituencyPercentiles,
      genderDemography: getGenderDemography(
        params.districtId,
        params.constituencyId,
      ),
      ageDemography: getAgeDemography(params.districtId, params.constituencyId),
      parties79: PARTIES_2079.byConstituency.get(constituencyKey) ?? [],
    }
  },
  component: ConstituencySheet,
})

function ConstituencySheet() {
  const { districtId, constituencyId } = Route.useParams()
  const { current: map } = useMap()
  const { constituencyBbox } = useRouterState({
    select: (state) => state.location.state,
  })

  const {
    candidates79,
    candidates82,
    constituencyPercentiles,
    genderDemography,
    ageDemography,
    parties79,
  } = Route.useLoaderData()
  const [isOpen, setIsOpen] = useState(candidates79.length > 0)
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const districtName = candidates79[0].districtName
  const constituencyName = `${districtName}-${constituencyId}`
  const constituencyKey = `${districtId}-${constituencyId}`

  useEffect(() => {
    setIsOpen(candidates79.length > 0)
  }, [candidates79])

  useEffect(() => {
    const getPadding = () => {
      if (isMobile) {
        // On mobile, add significant bottom padding to account for drawer
        // Drawer is fixed at bottom with max-h-[60%], so use 60% of viewport height
        const viewportHeight = window.innerHeight
        const drawerHeight = viewportHeight * 0.6
        // Add extra buffer for UI elements and ensure constituency is visible
        const bottomPadding = Math.max(drawerHeight + 40, 400)

        return {
          bottom: bottomPadding,
          left: 20,
          right: 20,
          top: 120,
        }
      } else {
        // On desktop, use moderate padding for sheet overlay
        return {
          left: 50,
          right: 400,
          top: 120,
        }
      }
    }
    const fitBoundsToConstituency = () => {
      if (constituencyBbox) {
        map?.fitBounds(constituencyBbox, {
          padding: getPadding(),
          duration: 1000,
          maxZoom: 12, // Prevent excessive zoom on small constituencies
        })
        return true
      }
      if (
        map &&
        map.getSource('constituencies') &&
        map.isSourceLoaded('constituencies')
      ) {
        const features = map.querySourceFeatures('constituencies', {
          sourceLayer: 'constituencies',
          filter: ['==', ['get', 'constituency_id'], constituencyKey],
        })
        if (features.length === 0) return false
        const constituencyFeature = features[0]
        const [minLng, minLat, maxLng, maxLat] = bbox(constituencyFeature)
        map.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          {
            padding: getPadding(),
            duration: 1000,
            maxZoom: 12, // Prevent excessive zoom on small constituencies
          },
        )
        return true // Success
      }
      return false // Not ready yet
    }

    // Try immediately
    if (fitBoundsToConstituency()) return

    // TODO: Do this better
    // If not ready, set up intervals to retry with exponential backoff
    const retryDelays = [100, 300, 600, 1200, 2000] // Progressive delays
    let retryCount = 0

    const retryInterval = setInterval(() => {
      if (fitBoundsToConstituency() || retryCount >= retryDelays.length - 1) {
        clearInterval(retryInterval)
      }
      retryCount++
    }, retryDelays[retryCount] || 2000)

    return () => {
      clearInterval(retryInterval)
    }
  }, [constituencyKey, isMobile, map, constituencyBbox])

  const content = (
    <div className="flex flex-col gap-6 px-4">
      <ConstituencyMinimap
        districtId={districtId}
        constituencyId={constituencyId}
        navBbox={constituencyBbox}
      />
      <TopVotesChart candidates={candidates79} />
      <WinningMargin
        candidates={candidates79}
        percentile={constituencyPercentiles.get(constituencyKey)}
      />
      <HistoricalContext />
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
      <Candidacies candidates79={candidates79} candidates82={candidates82} />
      <ProportionalRepresentation parties={parties79} />
    </div>
  )

  if (isMobile) {
    return (
      <Drawer.Root
        open={isOpen}
        onOpenChange={(newOpen) => {
          setIsOpen(newOpen)
          if (!newOpen) {
            navigate({ to: '/' })
          }
        }}
        modal={false}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/40" />
          <Drawer.Content className="bg-background rounded-t-3xl border-t shadow flex flex-col max-h-[60%] lg:h-[320px] fixed bottom-0 left-0 right-0 outline-none">
            <div
              aria-hidden
              className="mx-auto w-12 mt-4 h-1.5 shrink-0 rounded-full bg-gray-300 mb-4"
            />
            <Drawer.Title className="text-xl pb-3 font-semibold px-4 border-b">
              {constituencyName}
            </Drawer.Title>
            <Drawer.Description className="text-sm text-gray-600 px-4 sr-only">
              Overvierw of candidates, charts to understand electoral patterns
            </Drawer.Description>
            <div className="py-4 rounded-t-3xl flex-1 overflow-y-auto">
              {content}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    )
  }

  return (
    <Sheet
      modal={false}
      open={isOpen}
      onOpenChange={(newOpen) => {
        setIsOpen(newOpen)
        if (!newOpen) {
          navigate({ to: '/' })
        }
      }}
    >
      <SheetContent
        className={'overflow-y-auto pb-4 sm:max-w-111'}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <SheetHeader className="border-b sticky top-0 bg-background z-2">
          <SheetTitle className="text-2xl">{constituencyName}</SheetTitle>
          <SheetDescription className="sr-only">
            List of candidates
          </SheetDescription>
        </SheetHeader>
        {content}
      </SheetContent>
    </Sheet>
  )
}
