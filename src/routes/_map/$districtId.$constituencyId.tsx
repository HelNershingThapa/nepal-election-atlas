import { createFileRoute, useNavigate } from '@tanstack/react-router'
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
import { computeMarginPercentiles } from '@/utils/elections/insights'
import { ELECTION_2079, ELECTION_2082 } from '@/domain/elections'
import { getAgeDemography, getGenderDemography } from '@/utils/demography'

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
      constituencyPercentiles,
      genderDemography: getGenderDemography(
        params.districtId,
        params.constituencyId,
      ),
      ageDemography: getAgeDemography(params.districtId, params.constituencyId),
    }
  },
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
  const districtName = candidates79[0].districtName
  const constituencyName = `${districtName}-${constituencyId}`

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
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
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
                {constituencyName}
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
