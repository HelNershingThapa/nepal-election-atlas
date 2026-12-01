import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type { ElectionParty, ResultCandidate } from '@/types/elections'

export const FPTPContrast = ({
  candidates,
  parties,
}: {
  candidates: Array<ResultCandidate>
  parties: ElectionParty[]
}) => {
  const totalVotes = candidates.reduce((acc, c) => acc + c.votes, 0)
  const fptpWinner = candidates[0]
  // FPTP stats
  const winnerShare = (fptpWinner.votes / totalVotes) * 100

  const sortedCandidates = [...candidates].sort((a, b) => b.votes - a.votes)
  const runnerUp = sortedCandidates[1]
  const margin = ((fptpWinner.votes - runnerUp.votes) / totalVotes) * 100

  // PR stats
  const sortedParties = [...parties].sort((a, b) => b.votes - a.votes)
  const topPRParty = sortedParties[0]

  const isMismatch = topPRParty.party.key !== fptpWinner.party.key
  const weakMandate = winnerShare < 35
  const narrowWin = margin < 5

  return (
    <div className="flex flex-col gap-2">
      <Label className="text-lg font-semibold">FPTP Contrast</Label>
      <Separator className="my-2" />

      {/* Core seat outcome */}
      <p className="font-medium">
        Under FPTP, the seat was won by&nbsp;
        <b style={{ color: fptpWinner.party.color }}>{fptpWinner.name}</b>(
        <b style={{ color: fptpWinner.party.color }}>{fptpWinner.partyName}</b>
        ).
      </p>

      {/* Vote share + margin */}
      <p>
        The winning candidate&nbsp;
        <b style={{ color: fptpWinner.party.color }}>{fptpWinner.name}</b>{' '}
        secured <b>{winnerShare.toFixed(1)}%</b> of total votes , defeating the
        runner-up <b style={{ color: runnerUp.party.color }}>{runnerUp.name}</b>
        (<b style={{ color: runnerUp.party.color }}>{runnerUp.partyName}</b>) by{' '}
        <b>{margin.toFixed(1)}%</b>.
      </p>

      {/* Mandate strength */}
      <p className="text-sm text-muted-foreground">
        {weakMandate ? (
          <>
            This was a weak plurality win — most voters supported other
            candidates.
          </>
        ) : (
          <>
            The winner achieved a relatively strong plurality under FPTP rules.
          </>
        )}
        {narrowWin && ' The contest was closely fought.'}
      </p>

      {/* PR mismatch insight */}
      {isMismatch && (
        <p className="text-sm">
          However, under PR voting, <b>{topPRParty.partyName}</b> received the
          highest overall vote share, suggesting broader party-level support
          than the FPTP seat outcome reflects.
        </p>
      )}

      {/* CTA */}
      <Button asChild variant="link" className="px-0">
        <Link
          to="/$mode/$year/constituency/$slug"
          params={(prev) => ({ ...prev, mode: 'fptp' })}
        >
          View FPTP results →
        </Link>
      </Button>
    </div>
  )
}
