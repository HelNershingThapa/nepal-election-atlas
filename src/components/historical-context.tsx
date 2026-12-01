import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Route } from '@/routes/_map/$mode/$year/constituency/$slug'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { INDEPENDENT } from '@/domain/parties'
import type { ResultCandidate } from '@/types/elections'

type Contest = {
  year: number
  winner?: ResultCandidate
  margin: number | null
}

const toContest = (year: number, candidates: ResultCandidate[]): Contest => {
  const winner = candidates.find((c) => c.isElected)
  const runnerUp = [...candidates]
    .filter((c) => !c.isElected)
    .sort((a, b) => b.votes - a.votes)[0]
  const totalVotes = candidates.reduce((s, c) => s + c.votes, 0)
  return {
    year,
    winner,
    margin:
      winner && runnerUp && totalVotes
        ? ((winner.votes - runnerUp.votes) / totalVotes) * 100
        : null,
  }
}

/** A seat is retained only by the same Party; Independents never continue. */
const isSameParty = (a: ResultCandidate, b: ResultCandidate) =>
  a.party.key === b.party.key && a.party.key !== INDEPENDENT.key

export const HistoricalContext = () => {
  const { candidatesByYear } = Route.useLoaderData()
  const contests = candidatesByYear.map(({ year, candidates }) =>
    toContest(year, candidates),
  )

  const [previous, latest] = contests.slice(-2)
  const before = previous.winner
  const after = latest.winner
  const seatChanged = before && after && !isSameParty(before, after)

  return (
    <div className="flex flex-col">
      <Label className="text-lg font-semibold">Historical Context</Label>
      <Separator className="my-2 mb-3" />
      <div className="flex flex-col gap-3">
        {contests.map((contest) => (
          <ElectionWinnerCard
            key={contest.year}
            year={String(contest.year)}
            winner={contest.winner}
            margin={contest.margin}
          />
        ))}
        {before && after && (
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <Badge variant={seatChanged ? 'destructive' : 'default'}>
                {seatChanged ? 'Seat changed party' : 'Seat retained'}
              </Badge>
            </div>
            <div className="text-sm italic text-muted-foreground">
              {seatChanged ? (
                <>
                  This constituency shifted from{' '}
                  <span
                    className="font-medium"
                    style={{ color: before.party.color }}
                  >
                    {before.partyName}
                  </span>{' '}
                  to{' '}
                  <span
                    className="font-medium"
                    style={{ color: after.party.color }}
                  >
                    {after.partyName}
                  </span>{' '}
                  in {latest.year}
                  {latest.margin !== null &&
                    previous.margin !== null &&
                    (latest.margin < previous.margin
                      ? ', with a closer contest.'
                      : ', with a stronger mandate.')}
                </>
              ) : (
                <>
                  <span className="font-medium">{after.partyName}</span>{' '}
                  retained this constituency in {previous.year} and{' '}
                  {latest.year}
                  {latest.margin !== null &&
                    previous.margin !== null &&
                    (latest.margin < previous.margin
                      ? ', though the race became more competitive.'
                      : ', consolidating its position.')}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const getInitials = (name: string) => {
  if (!name) return ''
  const words = name.trim().split(/\s+/)
  if (words.length === 1) return words[0][0]?.toUpperCase() ?? ''
  return (
    (words[0][0] ? words[0][0].toUpperCase() : '') +
    ' ' +
    (words[words.length - 1][0] ? words[words.length - 1][0].toUpperCase() : '')
  )
}

const ElectionWinnerCard = ({
  year,
  winner,
  margin,
}: {
  year: string
  winner?: ResultCandidate
  margin: number | null
}) => {
  return (
    <div className="border rounded p-2 bg-muted/50">
      <div className="font-semibold mb-1 uppercase text-muted-foreground text-[10px]">
        {year} Winner
      </div>
      {winner ? (
        <>
          <div className="flex gap-2 items-center">
            <div className="flex items-center gap-3 flex-1">
              <Avatar size="lg" className="data-[size=lg]:size-14 rounded-md">
                <AvatarImage
                  className="object-cover"
                  src={`https://result.election.gov.np/Images/Candidate/${winner.id}.jpg`}
                />
                <AvatarFallback>{getInitials(winner.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <div className="font-semibold text-base">{winner.name}</div>
                <div className="text-sm text-muted-foreground">
                  {winner.partyName}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="text-sm flex flex-col items-end">
                <span className="text-sm font-medium">
                  {winner.votes.toLocaleString()}
                </span>
                {margin !== null && (
                  <span className="text-xs text-muted-foreground font-mono ">
                    Margin:&nbsp;{margin.toFixed(2)}%
                  </span>
                )}
              </div>
              {winner.partyId && (
                <img
                  src={`https://result.election.gov.np/Images/symbol-hor-pa/${winner.partyId}.jpg`}
                  className="size-8 object-contain rounded-lg"
                />
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="text-muted-foreground">No data</div>
      )}
    </div>
  )
}
