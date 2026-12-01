import { Link } from '@tanstack/react-router'
import type { ElectionParty, ResultCandidate } from '@/types/elections'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'

export const PRContrast = ({
  fptpWinner,
  parties,
}: {
  fptpWinner: Pick<ResultCandidate, 'party' | 'partyName'>
  parties: ElectionParty[]
}) => {
  const totalVotes = parties.reduce((acc, p) => acc + p.votes, 0)

  const sorted = [...parties].sort((a, b) => b.votes - a.votes)
  const top = sorted[0]
  const second = sorted[1]

  const topShare = (top.votes / totalVotes) * 100
  const secondShare = second ? (second.votes / totalVotes) * 100 : 0

  const margin = second ? topShare - secondShare : topShare

  const isMismatch = top.party.key !== fptpWinner.party.key
  const isFragmented = topShare < 40

  return (
    <div className="flex flex-col gap-2">
      <Label className="text-lg font-semibold">PR Contrast</Label>
      <Separator className="my-2" />

      {/* Core takeaway */}
      <p className="font-medium">
        {isMismatch ? (
          <>
            The FPTP winning party{' '}
            <b style={{ color: fptpWinner.party.color }}>
              {fptpWinner.partyName}
            </b>{' '}
            was <span className="text-red-600">not</span> the most voted party
            under PR.
          </>
        ) : (
          <>
            The FPTP winner{' '}
            <b style={{ color: fptpWinner.party.color }}>
              {fptpWinner.partyName}
            </b>{' '}
            also led in PR votes.
          </>
        )}
      </p>

      {/* Vote share insight */}
      <p>
        <b style={{ color: top.party.color }}>{top.partyName}</b> received{' '}
        <b>{topShare.toFixed(1)}%</b> of all votes, leading{' '}
        {second && (
          <>
            <b style={{ color: second.party.color }}>{second.partyName}</b> by{' '}
            <b>{margin.toFixed(1)}%</b>
          </>
        )}
        .
      </p>

      {/* Fragmentation insight */}
      <p className="text-sm text-muted-foreground">
        {isFragmented ? (
          <>
            Votes were highly fragmented. No single party crossed 40% support,
            indicating a divided electorate.
          </>
        ) : (
          <>
            Vote consolidation around the leading party suggests a clearer
            mandate under PR.
          </>
        )}
      </p>

      {/* Hypothetical PR outcome */}
      {isMismatch && (
        <p className="text-sm">
          Under a proportional system, this constituency would more likely
          contribute representation to{' '}
          <b style={{ color: top.party.color }}>{top.partyName}</b>, rather than
          the FPTP seat winner.
        </p>
      )}

      <Button asChild variant="link" className="px-0">
        <Link
          to="/$mode/$year/constituency/$slug"
          params={(prev) => ({ ...prev, mode: 'pr' })}
        >
          View detailed PR results →
        </Link>
      </Button>
    </div>
  )
}
