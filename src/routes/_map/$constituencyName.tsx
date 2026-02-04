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
import { getDistrictId } from '@/utils/miscellaneous'

export const Route = createFileRoute('/_map/$constituencyName')({
  loader: ({ params }) => {
    const [districtName, constituencyNumber] =
      params.constituencyName.split('-')
    const districtId = getDistrictId(districtName)

    const constituencyKey = `${districtId}-${constituencyNumber}`
    const constituencyPercentiles = computeMarginPercentiles(
      ELECTION_2079.byConstituency,
    )

    return {
      candidates79: ELECTION_2079.byConstituency.get(constituencyKey) ?? [],
      candidates82: ELECTION_2082.byConstituency.get(constituencyKey) ?? [],
      candidates74: ELECTION_2074.byConstituency.get(constituencyKey) ?? [],
      constituencyPercentiles,
      genderDemography: getGenderDemography(
        districtId,
        Number(constituencyNumber),
      ),
      ageDemography: getAgeDemography(districtId, Number(constituencyNumber)),
      parties79: PARTIES_2079.byConstituency.get(constituencyKey) ?? [],
    }
  },
  component: ConstituencySheet,
})

function ConstituencySheet() {
  const { constituencyName } = Route.useParams()
  const [districtName, constituencyNumber] = constituencyName.split('-')
  const districtId = getDistrictId(districtName)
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
  const constituencyKey = `${districtId}-${constituencyNumber}`

  useEffect(() => {
    setIsOpen(candidates79.length > 0)
  }, [candidates79])

  useEffect(() => {
    const getPadding = () => {
      if (isMobile) {
        // On mobile, add significant bottom padding to account for drawer
        // Drawer is fixed at bottom with max-h-[69%], so use 69% of viewport height
        const viewportHeight = window.innerHeight
        const drawerHeight = viewportHeight * 0.69
        // Add extra buffer for UI elements and ensure constituency is visible
        const bottomPadding = Math.max(drawerHeight + 32, 400)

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
          right: 469,
          top: 120,
          bottom: 50,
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
        return
      } else {
        const features = map?.querySourceFeatures('constituencies', {
          sourceLayer: 'constituencies',
          filter: ['==', ['get', 'constituency_id'], constituencyKey],
        })
        if (!features || features.length === 0) return
        const constituencyFeature = features[0]
        const [minLng, minLat, maxLng, maxLat] = bbox(constituencyFeature)
        map?.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat],
          ],
          {
            padding: getPadding(),
            duration: 1000,
          },
        )
      }
    }

    if (map?.isStyleLoaded()) {
      fitBoundsToConstituency()
    } else {
      map?.on('load', fitBoundsToConstituency)
    }

    return () => {
      map?.off('load', fitBoundsToConstituency)
    }
  }, [constituencyKey, isMobile, map, constituencyBbox])

  const content = (
    <div className="flex flex-col gap-7 px-4">
      <ConstituencyMinimap
        districtId={districtId}
        constituencyId={constituencyNumber}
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
          <Drawer.Content className="bg-background z-5 rounded-t-3xl border-t shadow flex flex-col max-h-[69%] lg:h-80 fixed bottom-0 left-0 right-0 outline-none">
            <div
              aria-hidden
              className="mx-auto w-12 mt-4 h-1.5 shrink-0 rounded-full bg-gray-300 mb-4"
            />
            <Drawer.Title className="text-xl pb-3 font-semibold px-4 border-b">
              {constituencyName}
            </Drawer.Title>
            <Drawer.Description className="text-sm text-gray-600 px-4 sr-only">
              Overview of candidates, charts to understand electoral patterns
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
