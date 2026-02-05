import { Outlet, useMatch } from '@tanstack/react-router'
import { Drawer } from 'vaul'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'

export const InsightsPanel = () => {
  const isMobile = useIsMobile()
  const isInsightRouteActive = useMatch({
    from: '/_map',
    shouldThrow: false,
  })

  if (isMobile) {
    return (
      <Drawer.Root
        open={!!isInsightRouteActive}
        // onOpenChange={(newOpen) => {
        //   setIsOpen(newOpen)
        //   if (!newOpen) {
        //     navigate({ to: '/' })
        //   }
        // }}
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
      open={!!isInsightRouteActive}
      // onOpenChange={(newOpen) => {
      //   setIsOpen(newOpen)
      //   if (!newOpen) {
      //     navigate({ to: '/' })
      //   }
      // }}
    >
      <SheetContent
        className={'overflow-y-auto pb-4 sm:max-w-111'}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <Outlet />
      </SheetContent>
    </Sheet>
  )
}
