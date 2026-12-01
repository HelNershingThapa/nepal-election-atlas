import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import type { ElectoralSystem } from '@/domain/insights'
import { marginColors } from '@/data/constants'
import { getMapLegend } from '@/domain/insights'

export const Legend = ({
  colorMode,
  year,
  system,
}: {
  colorMode: 'party' | 'margin' | 'turnout'
  year: number
  system: ElectoralSystem
}) => {
  const title =
    colorMode === 'party'
      ? 'Party Color Legend'
      : colorMode === 'margin'
        ? 'Victory Margin Legend'
        : 'Voter Turnout Legend'

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="item-1"
      className="fixed left-4 bottom-4 border rounded-lg shadow-md px-4 bg-white"
    >
      <AccordionItem value="item-1">
        <AccordionTrigger className="text-xs sm:text-sm">
          {title}
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-2">
            {colorMode === 'party' &&
              getMapLegend(year, system).map(({ party, constituencies }) => (
                <li key={party.key} className="flex items-center gap-1.5">
                  <span
                    className="size-3.5 md:size-5 rounded-[6px] inline-block border"
                    style={{
                      background: party.color,
                    }}
                  />
                  <span className="text-xs md:text-sm">{party.name}</span>
                  <span className="text-xs text-muted-foreground ml-auto pl-2">
                    {constituencies}
                  </span>
                </li>
              ))}
            {colorMode === 'margin' && (
              <>
                <li className="flex items-center gap-1.5">
                  <span
                    className="size-5 rounded-[6px] inline-block border"
                    style={{ background: marginColors.tight }}
                  />
                  <span className="text-sm">Highly competitive (&lt;5%)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span
                    className="size-5 rounded-[6px] inline-block border"
                    style={{ background: marginColors.medium }}
                  />
                  <span className="text-sm">
                    Moderately competitive (5–15%)
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span
                    className="size-5 rounded-[6px] inline-block border"
                    style={{ background: marginColors.safe }}
                  />
                  <span className="text-sm">Safe seat (&gt;15%)</span>
                </li>
              </>
            )}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
