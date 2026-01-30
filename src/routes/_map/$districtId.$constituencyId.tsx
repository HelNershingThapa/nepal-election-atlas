import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Drawer } from 'vaul'
import { Candidacies } from '@/components/candidacies'
import { TopVotesChart } from '@/components/votes-count-chart'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'
import { WinningMargin } from '@/components/winning-margin'
import { Separator } from '@/components/ui/separator'
import { Demographics } from '@/components/demography'
import { groupByConstituency } from '@/utils/elections/groupBy'
import { normalizeCandidates } from '@/utils/elections/normalize'
import { computeMarginPercentiles } from '@/utils/elections/insights'

export const Route = createFileRoute('/_map/$districtId/$constituencyId')({
  params: {
    parse: ({ districtId, constituencyId }) => ({
      districtId: Number(districtId),
      constituencyId: Number(constituencyId),
    }),
  },
  loader: async ({ params }) => {
    const candidates79Raw = await fetch('/data/previous-results.json')
    const candidates79Json = await candidates79Raw.json()
    const candidates82Raw = await fetch('/data/candidates-2082.json')
    const candidates82Json = await candidates82Raw.json()
    const genderDemographyData = await fetch('/data/demo_gender.json')
    const genderDemography = await genderDemographyData.json()
    const ageDemographyData = await fetch('/data/demo_age.json')
    const ageDemography = await ageDemographyData.json()
    const normalizedCandidates79 = normalizeCandidates(candidates79Json, 2079)
    const normalizedCandidates82 = normalizeCandidates(candidates82Json, 2082)
    const byConstituency = groupByConstituency(normalizedCandidates79)
    const candidates79 = byConstituency.get(
      `${params.districtId}-${params.constituencyId}`,
    )
    const candidates82 = groupByConstituency(normalizedCandidates82).get(
      `${params.districtId}-${params.constituencyId}`,
    )
    const constituencyPercentiles = computeMarginPercentiles(byConstituency)
    return {
      candidates79,
      candidates82,
      constituencyPercentiles,
      genderDemography: genderDemography.find(
        (demography) =>
          demography.DistrictCd === params.districtId &&
          demography.F_CONST === params.constituencyId,
      ),
      ageDemography: ageDemography.find(
        (demography) =>
          demography.DistrictCd === params.districtId &&
          demography.F_CONST === params.constituencyId,
      ),
    }
  },
  // component: () => <div>kera</div>,
  component: ConstituencySheet,
})

function ConstituencySheet() {
  const { districtId, constituencyId } = Route.useParams()
  const {
    candidates79,
    candidates82,
    constituencyPercentiles,
    genderDemography,
    ageDemography,
  } = Route.useLoaderData()
  const [isOpen, setIsOpen] = useState(candidates79.length > 0)
  const isMobile = useIsMobile()
  const navigate = useNavigate()

  useEffect(() => {
    setIsOpen(candidates79.length > 0)
  }, [candidates79])

  const content = (
    <div className="flex flex-col gap-6 px-4">
      <TopVotesChart candidates={candidates79} />
      <WinningMargin
        candidates={candidates79}
        percentile={constituencyPercentiles.get(
          `${districtId}-${constituencyId}`,
        )}
      />
      <Demographics
        genderDemography={genderDemography}
        ageDemography={ageDemography}
      />
      <Candidacies candidates79={candidates79} candidates82={candidates82} />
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
          <Drawer.Content className="bg-gray-100 border-t shadow flex flex-col rounded-t-3xl mt-24 max-h-[60%] lg:h-[320px] fixed bottom-0 left-0 right-0 outline-none">
            <div className="py-4 bg-white rounded-t-3xl flex-1 overflow-y-auto">
              <div
                aria-hidden
                className="mx-auto w-12 h-1.5 shrink-0 rounded-full bg-gray-300 mb-6"
              />
              <Label className="text-xl font-semibold px-4">
                Constituency {districtId}-{constituencyId}
              </Label>
              <Separator className="my-4" />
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
          <SheetTitle className="text-2xl">
            {districtId}-{constituencyId}
          </SheetTitle>
          <SheetDescription className="sr-only">
            List of candidates
          </SheetDescription>
        </SheetHeader>
        {content}
      </SheetContent>
    </Sheet>
  )
}
