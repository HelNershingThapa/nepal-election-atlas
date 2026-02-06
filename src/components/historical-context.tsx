import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Route } from '@/routes/_map/$mode/$year/constituency/$slug'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getPartyColor } from '@/data/constants'

export const HistoricalContext = () => {
  const { candidates79, candidates74 } = Route.useLoaderData()

  const winner74 = candidates74.find((c) => c.isElected)
  const winner79 = candidates79.find((c) => c.isElected)

  const runnerUp74 = [...candidates74]
    .filter((c) => !c.isElected)
    .sort((a, b) => b.votes - a.votes)[0]

  const runnerUp79 = [...candidates79]
    .filter((c) => !c.isElected)
    .sort((a, b) => b.votes - a.votes)[0]

  const totalVotes74 = candidates74.reduce((s, c) => s + c.votes, 0)
  const totalVotes79 = candidates79.reduce((s, c) => s + c.votes, 0)

  const margin74 =
    winner74 && runnerUp74
      ? ((winner74.votes - runnerUp74.votes) / totalVotes74) * 100
      : null

  const margin79 =
    winner79 && runnerUp79
      ? ((winner79.votes - runnerUp79.votes) / totalVotes79) * 100
      : null

  const seatChanged =
    winner74 && winner79 && winner74.partyName !== winner79.partyName

  return (
    <div className="flex flex-col">
      <Label className="text-lg font-semibold">Historical Context</Label>
      <Separator className="my-2 mb-3" />
      <div className="flex flex-col gap-3">
        {/* Winners timeline */}
        <ElectionWinnerCard year="2074" winner={winner74} margin={margin74} />
        <ElectionWinnerCard year="2079" winner={winner79} margin={margin79} />
        <div className="space-y-1">
          {/* Seat behavior */}
          {winner74 && winner79 && (
            <div className="flex items-center gap-1">
              <Badge variant={seatChanged ? 'destructive' : 'default'}>
                {seatChanged ? 'Seat changed party' : 'Seat retained'}
              </Badge>
            </div>
          )}

          {/* Generated insight */}
          {winner74 && winner79 && (
            <div className="text-sm italic text-muted-foreground">
              {seatChanged ? (
                <>
                  This constituency shifted from{' '}
                  <span
                    className="font-medium"
                    style={{ color: getPartyColor(winner74.partyId) }}
                  >
                    {winner74.partyName}
                  </span>{' '}
                  to{' '}
                  <span
                    className="font-medium"
                    style={{ color: getPartyColor(winner79.partyId) }}
                  >
                    {winner79.partyName}
                  </span>{' '}
                  in 2079
                  {margin79 !== null &&
                    margin74 !== null &&
                    (margin79 < margin74
                      ? ', with a closer contest.'
                      : ', with a stronger mandate.')}
                </>
              ) : (
                <>
                  <span className="font-medium">{winner79.partyName}</span>{' '}
                  retained this constituency in both elections
                  {margin79 !== null &&
                    margin74 !== null &&
                    (margin79 < margin74
                      ? ', though the race became more competitive.'
                      : ', consolidating its position.')}
                </>
              )}
            </div>
          )}
        </div>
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
  winner?: any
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
                  src={`https://result.election.gov.np/Images/Symbols/${winner.partyId}.jpg`}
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
