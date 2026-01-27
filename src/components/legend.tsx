import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { parties } from '@/data/constants'

export const Legend = () => {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="item-1"
      className="fixed left-4 bottom-4 border rounded-lg shadow-md px-4 bg-white"
    >
      <AccordionItem value="item-1">
        <AccordionTrigger>पार्टी रंग</AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-2">
            {Object.entries(parties).map(([id, { color, name }]) => (
              <li key={id} className="flex items-center gap-1.5">
                <span
                  className="size-5 rounded-[6px] inline-block border"
                  style={{
                    background: color,
                  }}
                />
                <span className="text-sm">{name || id}</span>
              </li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
