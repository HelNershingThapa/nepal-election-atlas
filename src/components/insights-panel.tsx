import { Outlet, useMatch } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { Drawer } from 'vaul'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'

export const InsightsPanel = () => {
  const isMobile = useIsMobile()
  const constituencySlugMatch = useMatch({
    from: '/_map/$mode/$year/constituency/$slug',
    shouldThrow: false,
  })
  const constituencyIndexMatch = useMatch({
    from: '/_map/$mode/$year/constituency/',
    shouldThrow: false,
  })
  const districtMatch = useMatch({
    from: '/_map/$mode/$year/district/$slug',
    shouldThrow: false,
  })
  const provinceMatch = useMatch({
    from: '/_map/$mode/$year/province/$slug',
    shouldThrow: false,
  })

  const isMapRouteActive =
    constituencySlugMatch ||
    constituencyIndexMatch ||
    districtMatch ||
    provinceMatch

  const [isDismissed, setIsDismissed] = useState(false)

  // Re-open the sheet when navigating to a new detail route
  const detailSlug =
    constituencySlugMatch?.params.slug ??
    districtMatch?.params.slug ??
    provinceMatch?.params.slug
  const prevSlugRef = useRef(detailSlug)
  if (prevSlugRef.current !== detailSlug) {
    prevSlugRef.current = detailSlug
    if (isDismissed) {
      setIsDismissed(false)
    }
  }

  const isOpen = !!isMapRouteActive && !isDismissed

  const handleClose = () => {
    setIsDismissed(true)
  }

  if (isMobile) {
    return (
      <Drawer.Root
        open={isOpen}
        onOpenChange={(newOpen) => {
          if (!newOpen) {
            handleClose()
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
            <Outlet />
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
        if (!newOpen) {
          handleClose()
        }
      }}
    >
      <SheetContent
        className={'overflow-y-auto sm:max-w-111'}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <Outlet />
      </SheetContent>
    </Sheet>
  )
}
