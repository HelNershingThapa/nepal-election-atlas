import { InfoIcon } from 'lucide-react'
import type { ResultCandidate } from '@/types/elections'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'

export const WinningMargin = ({
  candidates,
  competitiveness,
}: {
  candidates: Array<ResultCandidate>
  competitiveness: { rank?: number; total: number }
}) => {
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
    const { rank, total } = competitiveness
    if (!rank) return null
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
    if (rank <= total * 0.05) {
      return 'One of the closest contests in the entire election.'
    }
    const tighter = Math.round(((total - rank) / total) * 100)
    return `${tighter}% of constituencies had a larger margin nationwide.`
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
