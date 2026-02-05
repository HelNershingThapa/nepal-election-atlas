import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { getPartyColor } from '../data/constants'
import type { Dispatch, SetStateAction } from 'react'
import type { ResultCandidate, UpcomingCandidate } from '@/types/elections'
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

export const Candidacies = ({
  candidates79,
  candidates82,
}: {
  candidates79: ResultCandidate[]
  candidates82: UpcomingCandidate[]
}) => {
  const [activeTab, setActiveTab] = useState('2079')
  const [showAll79, setShowAll79] = useState(false)
  const [showAll82, setShowAll82] = useState(false)

  const winnerVotes = candidates79[0]?.votes || 0

  // Sort and limit candidates for 2079
  const sortedCandidates79 = [...candidates79].sort(
    (a, b) => Number(b.votes) - Number(a.votes),
  )
  const displayCandidates79 = showAll79
    ? sortedCandidates79
    : sortedCandidates79.slice(0, 5)

  // Sort and limit candidates for 2082 (keep original order or sort by name)
  const sortedCandidates82 = [...candidates82].sort((a, b) =>
    a.name.localeCompare(b.name),
  )
  const displayCandidates82 = showAll82
    ? sortedCandidates82
    : sortedCandidates82.slice(0, 5)

  return (
    <div className="flex flex-col">
      <Label className="text-lg font-semibold">
        FPTP Candidacies (प्रत्यक्ष)
      </Label>
      <Separator className="my-2 mb-3" />
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="2079">Election 2079</TabsTrigger>
          <TabsTrigger value="2082">Candidates 2082</TabsTrigger>
        </TabsList>
        <TabsContent value="2079" className="mt-4">
          <Accordion type="multiple">
            {displayCandidates79.map((candidate79) => (
              <CandidateCard2079
                key={candidate79.id}
                candidate={candidate79}
                setActiveTab={setActiveTab}
                winnerVotes={winnerVotes}
                candidates82={candidates82}
              />
            ))}
          </Accordion>
          {candidates79.length > 5 && (
            <div className="flex justify-center items-center">
              <Button
                size="sm"
                variant={'ghost'}
                onClick={() => setShowAll79(!showAll79)}
                className="mt-2 underline text-muted-foreground  underline-offset-1"
              >
                {showAll79 ? 'Show Less' : 'Show All'}
              </Button>
            </div>
          )}
        </TabsContent>
        <TabsContent value="2082" className="mt-4">
          <div className="flex flex-col gap-4 px-0 pb-6">
            {candidates82.length === 0 ? (
              <div className="text-muted-foreground text-center">
                No candidates registered for 2082.
              </div>
            ) : (
              <>
                <Accordion type="multiple">
                  {displayCandidates82.map((candidate2082) => (
                    <CandidateCard2082
                      key={candidate2082.id}
                      candidate={candidate2082}
                      setActiveTab={setActiveTab}
                      candidates79={candidates79}
                    />
                  ))}
                </Accordion>
                {candidates82.length > 5 && (
                  <div className="flex justify-center items-center">
                    <Button
                      size="sm"
                      variant={'ghost'}
                      onClick={() => setShowAll82(!showAll82)}
                      className="mt-2 underline text-muted-foreground underline-offset-1"
                    >
                      {showAll82 ? 'Show Less' : 'Show All'}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

const CandidateCard2082 = ({
  candidate,
  setActiveTab,
  candidates79,
}: {
  candidate: UpcomingCandidate
  setActiveTab: Dispatch<SetStateAction<string>>
  candidates79: Array<ResultCandidate>
}) => {
  // Find out where this candidate is giving their candidacy in 2082 elections
  const candidacy2079 = candidates79.find(
    (candidate2079) =>
      candidate2079.name === candidate.name &&
      candidate2079.fatherName === candidate.fatherName &&
      candidate2079.citizenshipDistrict === candidate.citizenshipDistrict,
  )

  return (
    <AccordionItem
      className={cn('border-b-0 rounded-lg')}
      value={String(candidate.id)}
    >
      <AccordionTrigger className="hover:no-underline pr-2 py-4 pb-2">
        <div className="flex flex-col w-full">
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
                </div>
                <p className="text-sm text-muted-foreground">
                  {candidate.partyName}
                </p>
              </div>
            </div>
          </div>
          {candidacy2079 && (
            <div className="mt-1 rounded flex items-center border border-blue-500 border-dashed px-2 py-1">
              <Link
                to="/$mode/$year/constituency/$slug"
                params={(prev) => ({
                  ...prev,
                  slug: `${getDistrictName(candidacy2079.districtCode)}-${candidacy2079.constituencyNumber}`,
                })}
                onClick={() => {
                  setActiveTab('2079')
                }}
              >
                {candidacy2079.districtName}-{candidacy2079.constituencyNumber}
              </Link>
              <span className="font-medium text-sm">
                &nbsp;
                {candidacy2079.isElected ? 'Winner' : 'Candidate'}
                &nbsp;for 2079
              </span>
            </div>
          )}
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Age:</span> {candidate.age} (
            {candidate.gender})
          </p>
          <p>
            <span className="font-medium">Education:</span>
            {candidate.qualification}
          </p>
          {candidate.fatherName && (
            <p>
              <span className="font-medium">Father:</span>
              {candidate.fatherName}
            </p>
          )}
          {candidate.spouseName && (
            <p>
              <span className="font-medium">Spouse:</span>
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

const CandidateCard2079 = ({
  candidate,
  setActiveTab,
  winnerVotes,
  candidates82,
}: {
  candidate: ResultCandidate
  setActiveTab: Dispatch<SetStateAction<string>>
  winnerVotes: number
  candidates82: Array<UpcomingCandidate>
}) => {
  // Find out where this candidate is giving their candidacy in 2082 elections
  const candidacy2082 = candidates82.find(
    (candidate2082) =>
      candidate2082.name === candidate.name &&
      candidate2082.fatherName === candidate.fatherName &&
      candidate2082.citizenshipDistrict === candidate.citizenshipDistrict,
  )

  const progressValue = winnerVotes ? (candidate.votes / winnerVotes) * 100 : 0
  const partyColor = getPartyColor(candidate.partyId)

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
                <img
                  src={`https://result.election.gov.np/Images/Symbols/${candidate.partyId}.jpg`}
                  className="size-8 object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
          {candidacy2082 && (
            <div className="mt-1 rounded flex items-center border border-blue-500 border-dashed px-2 py-1">
              <Link
                to="/$mode/$year/constituency/$slug"
                params={(prev) => ({
                  ...prev,
                  slug: `${getDistrictName(candidacy2082.districtCode)}-${candidacy2082.constituencyNumber}`,
                })}
                onClick={() => {
                  setActiveTab('2082')
                }}
              >
                {candidacy2082.districtName}-{candidacy2082.constituencyNumber}
              </Link>
              <span className="font-medium text-sm">
                &nbsp;Candidate for 2082
              </span>
            </div>
          )}
        </div>
        {progressValue && progressValue !== 100 && (
          <Progress
            className="h-0.5 bg-primary/5 absolute bottom-0"
            indicatorStyle={{ backgroundColor: partyColor }}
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
          <p>
            <span className="font-medium">Education:</span>{' '}
            {candidate.qualification}
          </p>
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
