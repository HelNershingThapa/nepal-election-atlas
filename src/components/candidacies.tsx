import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { ResultCandidate } from '@/types/elections'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { getDistrictName } from '@/utils/miscellaneous'
import { ELECTION_YEARS, findCandidacy } from '@/domain/elections'
import { Route } from '@/routes/_map/$mode/$year/constituency/$slug'

const LATEST_FIRST = [...ELECTION_YEARS].reverse()
const COLLAPSED_COUNT = 5

export const Candidacies = () => {
  const { year, candidatesByYear } = Route.useLoaderData()
  const [activeTab, setActiveTab] = useState(String(year))
  const byYear = new Map(candidatesByYear.map((e) => [e.year, e.candidates]))

  return (
    <div className="flex flex-col">
      <Label className="text-lg font-semibold">
        FPTP Candidacies (प्रत्यक्ष)
      </Label>
      <Separator className="my-2 mb-3" />
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          {LATEST_FIRST.map((electionYear) => (
            <TabsTrigger key={electionYear} value={String(electionYear)}>
              Election {electionYear}
            </TabsTrigger>
          ))}
        </TabsList>
        {LATEST_FIRST.map((electionYear) => (
          <TabsContent
            key={electionYear}
            value={String(electionYear)}
            className="mt-4"
          >
            <ElectionCandidacies
              year={electionYear}
              candidates={byYear.get(electionYear) ?? []}
              onFollowCandidate={(otherYear) => setActiveTab(String(otherYear))}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

const ElectionCandidacies = ({
  year,
  candidates,
  onFollowCandidate,
}: {
  year: number
  candidates: ResultCandidate[]
  onFollowCandidate: (year: number) => void
}) => {
  const [showAll, setShowAll] = useState(false)

  if (candidates.length === 0) {
    return (
      <div className="text-muted-foreground text-center pb-6">
        No candidacies recorded for {year}.
      </div>
    )
  }

  const winnerVotes = candidates[0]?.votes || 0
  const displayed = showAll ? candidates : candidates.slice(0, COLLAPSED_COUNT)

  return (
    <>
      <Accordion type="multiple">
        {displayed.map((candidate) => (
          <CandidacyCard
            key={candidate.id}
            candidate={candidate}
            winnerVotes={winnerVotes}
            onFollowCandidate={onFollowCandidate}
          />
        ))}
      </Accordion>
      {candidates.length > COLLAPSED_COUNT && (
        <div className="flex justify-center items-center">
          <Button
            size="sm"
            variant={'ghost'}
            onClick={() => setShowAll(!showAll)}
            className="mt-2 underline text-muted-foreground underline-offset-1"
          >
            {showAll ? 'Show Less' : 'Show All'}
          </Button>
        </div>
      )}
    </>
  )
}

const CandidacyCard = ({
  candidate,
  winnerVotes,
  onFollowCandidate,
}: {
  candidate: ResultCandidate
  winnerVotes: number
  onFollowCandidate: (year: number) => void
}) => {
  // The same Candidate's Candidacies in the other Elections.
  const otherCandidacies = ELECTION_YEARS.filter((y) => y !== candidate.year)
    .map((y) => findCandidacy(y, candidate))
    .filter((c): c is ResultCandidate => Boolean(c))

  const progressValue = winnerVotes ? (candidate.votes / winnerVotes) * 100 : 0

  return (
    <AccordionItem
      className={cn(
        'border-b-0 rounded-lg',
        candidate.isElected && 'bg-green-50 border-green-200',
      )}
      value={String(candidate.id)}
    >
      <AccordionTrigger className="hover:no-underline relative pr-2 py-4 pb-2">
        <div className="flex flex-col w-full gap-1">
          <div className="flex items-start gap-2">
            <img
              src={`https://result.election.gov.np/Images/Candidate/${candidate.id}.jpg`}
              alt={candidate.name}
              className="size-14 object-cover rounded-lg"
            />
            <div className="flex-1 flex justify-between items-center gap-2">
              <div className="flex flex-col flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-gray-900 text-base">
                    {candidate.name}
                  </h4>
                  {candidate.isElected && (
                    <span className="text-xs self-start bg-green-600 text-white px-2 py-1 rounded-full">
                      Elected
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {candidate.partyName}
                </p>
              </div>
              <div className="flex gap-6">
                <span className="text-xl">
                  {candidate.votes.toLocaleString()}
                </span>
                {candidate.partyId && (
                  <img
                    src={`https://result.election.gov.np/Images/symbol-hor-pa/${candidate.partyId}.jpg`}
                    className="size-8 object-contain rounded-lg"
                  />
                )}
              </div>
            </div>
          </div>
          {otherCandidacies.map((other) => (
            <div
              key={other.year}
              className="mt-1 rounded flex items-center border border-blue-500 border-dashed px-2 py-1"
            >
              <Link
                to="/$mode/$year/constituency/$slug"
                params={(prev) => ({
                  ...prev,
                  slug: `${getDistrictName(other.districtCode)}-${other.constituencyNumber}`,
                })}
                onClick={() => onFollowCandidate(other.year)}
              >
                {other.districtName}-{other.constituencyNumber}
              </Link>
              <span className="font-medium text-sm">
                &nbsp;{other.isElected ? 'Winner' : 'Candidate'} in {other.year}
              </span>
            </div>
          ))}
        </div>
        {progressValue > 0 && progressValue !== 100 && (
          <Progress
            className="h-0.5 bg-primary/5 absolute bottom-0"
            indicatorStyle={{ backgroundColor: candidate.party.color }}
            value={progressValue}
          />
        )}
      </AccordionTrigger>
      <AccordionContent>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Age:</span> {candidate.age} (
            {candidate.gender})
          </p>
          {candidate.qualification && (
            <p>
              <span className="font-medium">Education:</span>{' '}
              {candidate.qualification}
            </p>
          )}
          {candidate.fatherName && (
            <p>
              <span className="font-medium">Father:</span>{' '}
              {candidate.fatherName}
            </p>
          )}
          {candidate.spouseName && (
            <p>
              <span className="font-medium">Spouse:</span>{' '}
              {candidate.spouseName}
            </p>
          )}
          {candidate.address && (
            <p>
              <span className="font-medium">Address:</span> {candidate.address}
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}
