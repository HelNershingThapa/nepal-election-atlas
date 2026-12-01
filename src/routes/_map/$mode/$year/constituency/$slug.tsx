import { Link, createFileRoute, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import bbox from '@turf/bbox'
import { useMap } from 'react-map-gl/maplibre'
import { Drawer } from 'vaul'
import { ensureMapParams } from '@/routes/-map-year'
import {
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'
import { ELECTION_YEARS, getElection, getElectionPR } from '@/domain/elections'
import { getCompetitivenessRank } from '@/domain/insights'
import { getAgeDemography, getGenderDemography } from '@/utils/demography'
import { ConstituencyMinimap } from '@/components/constituency-minimap'
import { getDistrictId } from '@/utils/miscellaneous'
import { Button } from '@/components/ui/button'
import { PRConstituencyInsight } from './-components/pr-constituency.insight'
import { FPTPConstituencyInsight } from './-components/fptp-constituency-insight'

export const Route = createFileRoute('/_map/$mode/$year/constituency/$slug')({
  beforeLoad: ({ params }) => ensureMapParams(params),
  loader: ({ params }) => {
    const [districtName, constituencyNumber] = params.slug.split('-')
    const districtId = getDistrictId(districtName)
    const year = Number(params.year)
    const constituencyKey = `${districtId}-${constituencyNumber}`

    const byVotes = <T extends { votes: number }>(items: T[] = []) =>
      [...items].sort((a, b) => b.votes - a.votes)

    return {
      year,
      constituencyKey,
      candidates: byVotes(
        getElection(year).byConstituency.get(constituencyKey),
      ),
      parties: byVotes(getElectionPR(year).byConstituency.get(constituencyKey)),
      candidatesByYear: ELECTION_YEARS.map((electionYear) => ({
        year: electionYear,
        candidates: byVotes(
          getElection(electionYear).byConstituency.get(constituencyKey),
        ),
      })),
      competitiveness: getCompetitivenessRank(year, constituencyKey),
      genderDemography: getGenderDemography(
        districtId,
        Number(constituencyNumber),
      ),
      ageDemography: getAgeDemography(districtId, Number(constituencyNumber)),
    }
  },
  head: ({ params }) => {
    return {
      meta: [
        {
          title: `${params.slug} · ${params.mode.toUpperCase()} · ${params.year} | Nepal Election Atlas`,
        },
      ],
    }
  },
  component: ConstituencySheet,
})

function ConstituencySheet() {
  const isMobile = useIsMobile()
  const { slug, mode } = Route.useParams()
  const { constituencyKey } = Route.useLoaderData()
  const [districtName, constituencyNumberRaw] = slug.split('-')
  const constituencyNumber = Number(constituencyNumberRaw)
  const districtId = getDistrictId(districtName)
  const { current: map } = useMap()
  const { constituencyBbox } = useRouterState({
    select: (state) => state.location.state,
  })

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
        constituencyNumber={constituencyNumber}
        navBbox={constituencyBbox}
      />
      {mode === 'fptp' ? (
        <FPTPConstituencyInsight />
      ) : (
        <PRConstituencyInsight />
      )}
    </div>
  )

  if (isMobile) {
    return (
      <>
        <Drawer.Title className="text-xl pb-3 font-semibold px-4 border-b capitalize">
          {slug}
        </Drawer.Title>
        <Drawer.Description className="text-sm text-gray-600 px-4 sr-only">
          Overview of candidates, charts to understand electoral patterns
        </Drawer.Description>
        <div className="pt-4 rounded-t-3xl flex-1 overflow-y-auto">
          {content}
          <Footer districtName={districtName} />
        </div>
      </>
    )
  }

  return (
    <>
      <SheetHeader className="border-b sticky top-0 bg-background z-2">
        <SheetTitle className="text-2xl capitalize">{slug}</SheetTitle>
        <SheetDescription className="sr-only">
          List of candidates
        </SheetDescription>
      </SheetHeader>
      {content}
      <SheetFooter className="p-0">
        <Footer districtName={districtName} />
      </SheetFooter>
    </>
  )
}

const Footer = ({ districtName }: { districtName: string }) => {
  return (
    <div className="border-t py-2">
      <Button
        asChild
        className="text-muted-foreground"
        variant="link"
        size={'sm'}
      >
        <Link
          to="/$mode/$year/district/$slug"
          params={(prev) => ({ ...prev, slug: districtName })}
        >
          View {districtName} Overview
        </Link>
      </Button>
    </div>
  )
}
