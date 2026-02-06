import { InfoIcon } from 'lucide-react'
import type { ResultCandidate } from '@/types/elections'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import marginPercentages2079 from '@/data/margin-percentage-2079.json'
import { Route } from '@/routes/_map/$mode/$year/constituency/$slug'
import { getDistrictId } from '@/utils/miscellaneous'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'

export const WinningMargin = ({
  candidates,
  percentile,
}: {
  candidates: Array<ResultCandidate>
  percentile?: number
}) => {
  const { slug } = Route.useParams()
  const [districtName, constituencyId] = slug.split('-')
  const districtId = getDistrictId(districtName)
  if (candidates.length < 2) {
    return null
  }
  const winner = candidates[0]
  const runnerUp = candidates[1]
  const absMargin = winner.votes - runnerUp.votes
  const percentMargin = (
    (absMargin / (winner.votes + runnerUp.votes)) *
    100
  ).toFixed(2)
  // Visual scale thresholds (example):
  // >20%: Landslide, 10-20%: Comfortable, 5-10%: Marginal, <5%: Nail-biter
  let scale = ''
  const percent = Math.abs(Number(percentMargin))
  if (percent > 20) scale = 'Landslide'
  else if (percent > 10) scale = 'Comfortable'
  else if (percent > 5) scale = 'Competitive'
  else if (percent > 2) scale = 'Marginal'
  else scale = '🔥 Nail-biter'

  const getContextualText = () => {
    const total = marginPercentages2079.length
    const rank =
      marginPercentages2079.findIndex(
        (item) => item.constituencyId === `${districtId}-${constituencyId}`,
      ) + 1 // +1 to convert index to rank
    if (rank === 1) {
      return 'The most competitive constituency in the election.'
    }
    if (rank <= 5) {
      return `Among the top ${rank} most competitive constituencies nationally.`
    }
    if (rank === total) {
      return 'The least competitive constituency in the election.'
    }
    if (rank > total - 5) {
      const positionFromBottom = total - rank + 1
      return `Among the ${positionFromBottom} least competitive constituencies nationally.`
    }
    if (percentile >= 95) {
      return 'One of the closest contests in the entire election.'
    }
    return `${percentile?.toFixed()}% of constituencies had a larger margin percentage nationwide.`
  }

  // Based on percentage margin, get contextual competitiveness
  const contextual = getContextualText()

  return (
    <div className="flex flex-col">
      <div className="flex gap-2 justify-between items-center">
        <div className="flex gap-1 items-baseline">
          <Label className="font-semibold text-lg tracking-tight">
            Victory Margin
          </Label>
          <HoverCard openDelay={200}>
            <HoverCardTrigger>
              <InfoIcon className="size-4" />
            </HoverCardTrigger>
            <HoverCardContent className="max-w-xs text-xs bg-foreground text-background">
              The percentage difference between the winner and the runner-up.
              <br />
              <br />
              Smaller margins mean closer, more competitive races.
              <br />
              <br />
              <math display="block" className="mt-2 mr-auto">
                <mfrac>
                  <mrow>
                    <mtext>Votes of winner</mtext>
                    <mo>−</mo>
                    <mtext>Votes of runner-up</mtext>
                  </mrow>
                  <mrow>
                    <mtext>Votes of winner + Votes of runner-up</mtext>
                  </mrow>
                </mfrac>
                <mo>×</mo>
                <mn>100</mn>
              </math>
            </HoverCardContent>
          </HoverCard>
        </div>
        <span className="inline-block px-2 py-1 bg-gray-200 text-xs font-semibold rounded-full">
          {scale}
        </span>
      </div>
      <Separator className="my-2 mb-3" />
      <div className="flex gap-16">
        <div className="flex flex-col">
          <span className="font-semibold uppercase text-xs text-muted-foreground tracking-tight">
            Percentage
          </span>{' '}
          <span className="text-4xl font-medium">
            {percentMargin}
            <span className="text-sm font-medium">%</span>
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-semibold uppercase text-xs text-muted-foreground tracking-tight">
            Absolute votes
          </span>{' '}
          <span className="text-4xl font-medium">
            {absMargin.toLocaleString()}
          </span>
        </div>
      </div>
      <div className="italic text-gray-600 text-sm mt-2">{contextual}</div>
    </div>
  )
}
