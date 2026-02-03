import { Menu } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Icons } from '@/components/icons'
import { Separator } from '@/components/ui/separator'

interface SidebarSheetProps {
  children?: ReactNode
}

export const SidebarSheet = ({ children }: SidebarSheetProps) => {
  return (
    <Sheet>
      <SheetTrigger className="md:hidden absolute left-4 top-3">
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent side="left" className="w-65 sm:w-100">
        <SheetHeader className="sr-only">
          <SheetTitle>Election Atlas Nepal Sidebar</SheetTitle>
          <SheetDescription>
            Controls to browse the election atlas
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col">
          <div className="relative w-fit mt-4 pl-4">
            <Icons.logo className="h-8 w-auto" />
            <span className="absolute -bottom-3 right-0 text-[8px] text-muted-foreground font-light uppercase">
              beta
            </span>
          </div>
          <Separator className="my-6" />
          <div className="flex flex-col gap-6 px-4">{children}</div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
