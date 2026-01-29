import type { Candidate } from '@/types/results'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { computeMarginPercentile } from '@/utils/election-insights'
import marginPercentages2079 from '@/data/margin-percentage-2079.json'

export const WinningMargin = ({
  candidates,
}: {
  candidates: Array<Candidate>
}) => {
  if (candidates.length < 2) {
    return null
  }
  const winner = candidates[0]
  const runnerUp = candidates[1]
  const absMargin = winner.TotalVoteReceived - runnerUp.TotalVoteReceived
  const percentMargin = (
    (absMargin / (winner.TotalVoteReceived + runnerUp.TotalVoteReceived)) *
    100
  ).toFixed(2)
  // Visual scale thresholds (example):
  // >20%: Landslide, 10-20%: Comfortable, 5-10%: Marginal, <5%: Nail-biter
  let scale = ''
  const percent = Math.abs(Number(percentMargin))
  if (percent > 20) scale = '🗳️ Landslide'
  else if (percent > 10) scale = '😌 Comfortable'
  else if (percent > 5) scale = '⚔️ Competitive'
  else if (percent > 2) scale = '⚖️ Marginal'
  else scale = '🔥 Nail-biter'

  const percentile = computeMarginPercentile(Number(percentMargin))

  const getContextualText = () => {
    const total = marginPercentages2079.length
    const rank =
      marginPercentages2079.findIndex(
        (item) =>
          item.constituencyId === `${winner.DistrictCd}-${winner.SCConstID}`,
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
    return `${percentile}% of constituencies had a larger margin percentage nationwide.`
  }

  // Based on percentage margin, get contextual competitiveness
  const contextual = getContextualText()

  return (
    <div className="mb-4">
      <div className="flex gap-2 justify-between items-center">
        <Label className="font-semibold text-lg tracking-tight">
          Victory Margin
        </Label>
        <span className="inline-block px-2 py-1 bg-gray-200 text-xs font-semibold rounded-full">
          {scale}
        </span>
      </div>
      <Separator className="my-2 mb-4" />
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
