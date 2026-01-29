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
import previousResults from '@/data/previous-results.json'
import { useIsMobile } from '@/hooks/use-mobile'
import { WinningMargin } from '@/components/winning-margin'
import { Separator } from '@/components/ui/separator'
import { Demographics } from '@/components/demography'

export const Route = createFileRoute('/_map/$districtId/$constituencyId')({
  component: ConstituencySheet,
})

function ConstituencySheet() {
  const isMobile = useIsMobile()

  const { districtId, constituencyId } = Route.useParams()
  const navigate = useNavigate()

  const candidates2079 =
    districtId !== undefined && constituencyId !== undefined
      ? previousResults.filter(
          (candidate) =>
            candidate.DistrictCd === Number(districtId) &&
            candidate.SCConstID === constituencyId,
        )
      : []

  const districtName = candidates2079[0]?.DistrictName || ''

  const [isOpen, setIsOpen] = useState(candidates2079.length > 0)

  useEffect(() => {
    setIsOpen(candidates2079.length > 0)
  }, [candidates2079])

  const content = (
    <div className="flex flex-col gap-6 px-4">
      <TopVotesChart candidates={candidates2079} />
      <WinningMargin candidates={candidates2079} />
      <Demographics
        districtId={Number(districtId)}
        constituencyId={Number(constituencyId)}
      />
      <Candidacies
        districtId={Number(districtId)}
        constituencyId={Number(constituencyId)}
      />
    </div>
  )

  console.log('isMobile', isMobile)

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
                Constituency {districtName}-{constituencyId}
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
            {districtName}-{constituencyId}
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
