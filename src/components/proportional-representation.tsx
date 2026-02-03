import { useState } from 'react'
import type { ElectionParty } from '@/types/elections'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { getPartyColor } from '@/data/constants'

export const ProportionalRepresentation = ({
  parties,
}: {
  parties: ElectionParty[]
}) => {
  const [showAll, setShowAll] = useState(false)
  const totalVotes = parties.reduce((acc, party) => acc + party.votes, 0)

  // Sort parties by votes (descending) and take top 5 or all
  const sortedParties = [...parties].sort((a, b) => b.votes - a.votes)
  const displayParties = showAll ? sortedParties : sortedParties.slice(0, 5)

  return (
    <div className="flex flex-col">
      <Label className="mb-2 text-lg font-semibold">
        Proportional Votes (समानुपातिक)
      </Label>
      <Separator className="my-2 mb-3" />
      <div className="flex flex-col gap-4">
        {displayParties.map((party) => (
          <PartyItem
            key={party.partyId}
            party={party}
            totalVotes={totalVotes}
          />
        ))}
      </div>
      {parties.length > 5 && (
        <div className="flex justify-center items-center">
          <Button
            size="sm"
            variant={'ghost'}
            onClick={() => setShowAll(!showAll)}
            className="mt-2 text-muted-foreground  underline underline-offset-1"
          >
            {showAll ? 'Show Less' : 'Show All'}
          </Button>
        </div>
      )}
    </div>
  )
}

const PartyItem = ({
  party,
  totalVotes,
}: {
  party: ElectionParty
  totalVotes: number
}) => {
  const progressValue = party.votes ? (party.votes / totalVotes) * 100 : 0
  const partyColor = getPartyColor(party.partyId)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <img
          src={`https://result.election.gov.np/Images/symbol-hor-pa/${party.partyId}.jpg`}
          alt={party.partyName}
          className="size-14 object-contain shrink-0 rounded-lg"
        />
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 text-base">
            {party.partyName}
          </h4>
        </div>
        <span className="text-xl ml-4">{party.votes.toLocaleString()}</span>
      </div>
      <Progress
        className="h-0.5 bg-primary/5"
        indicatorStyle={{ backgroundColor: partyColor }}
        value={progressValue}
      />
    </div>
  )
}
