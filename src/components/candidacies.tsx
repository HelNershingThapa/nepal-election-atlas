import { useState } from 'react'
import type { Candidate2079, Candidate2082 } from '@/types/results'
import type { Dispatch, SetStateAction } from 'react'
import candidates2082 from '@/data/candidates-2082.json'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import previousResults from '@/data/previous-results.json'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { parties } from '@/data/constants'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

export const Candidacies = ({
  districtId,
  constituencyId,
  setSelectedConstituencyCode,
}: {
  districtId: number
  constituencyId: number
  setSelectedConstituencyCode: Dispatch<SetStateAction<string | null>>
}) => {
  const [activeTab, setActiveTab] = useState('2079')
  // 2082 candidates for this constituency
  const candidates2082ForConstituency = candidates2082.filter(
    (candidate2082: any) =>
      candidate2082.DistrictCd === Number(districtId) &&
      String(candidate2082.SCConstID) === String(constituencyId),
  )

  const candidates2079 =
    districtId && constituencyId
      ? previousResults.filter(
          (candidate) =>
            candidate.DistrictCd === districtId &&
            candidate.SCConstID === String(constituencyId),
        )
      : []

  const winnerVotes = candidates2079[0]?.TotalVoteReceived || 0

  return (
    <div className="flex flex-col">
      <Label className="mb-2 text-lg font-semibold">Candidacies</Label>
      <Separator className="my-2 mb-3" />
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="2079">Election 2079</TabsTrigger>
          <TabsTrigger value="2082">Candidates 2082</TabsTrigger>
        </TabsList>
        <TabsContent value="2079" className="mt-4">
          <Accordion type="multiple">
            {candidates2079
              .sort(
                (a, b) =>
                  Number(b.TotalVoteReceived) - Number(a.TotalVoteReceived),
              )
              .map((candidate) => (
                <CandidateCard2079
                  key={candidate.CandidateID}
                  candidate={candidate}
                  setSelectedConstituencyCode={setSelectedConstituencyCode}
                  setActiveTab={setActiveTab}
                  winnerVotes={winnerVotes}
                />
              ))}
          </Accordion>
        </TabsContent>
        <TabsContent value="2082" className="mt-4">
          <div className="flex flex-col gap-4 px-0 pb-6">
            {candidates2082ForConstituency.length === 0 ? (
              <div className="text-muted-foreground text-center">
                No candidates registered for 2082.
              </div>
            ) : (
              <Accordion type="multiple">
                {candidates2082ForConstituency.map((candidate2082) => (
                  <CandidateCard2082
                    key={candidate2082.CandidateID}
                    candidate={candidate2082}
                    setSelectedConstituencyCode={setSelectedConstituencyCode}
                    setActiveTab={setActiveTab}
                  />
                ))}
              </Accordion>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

const CandidateCard2082 = ({
  candidate,
  setSelectedConstituencyCode,
  setActiveTab,
}: {
  candidate: Candidate2082
  setSelectedConstituencyCode: Dispatch<SetStateAction<string | null>>
  setActiveTab: Dispatch<SetStateAction<string>>
}) => {
  // Find out where this candidate is giving their candidacy in 2082 elections
  const candidacy2079 = previousResults.find(
    (candidate2079) =>
      candidate2079.CandidateName === candidate.CandidateName &&
      candidate2079.FATHER_NAME === candidate.FATHER_NAME &&
      candidate2079.CTZDIST === candidate.CTZDIST,
  )

  const handleCandidacyClick = () => {
    if (!candidacy2079) return
    setActiveTab('2079')
    setSelectedConstituencyCode(
      `${candidacy2079.DistrictCd}-${candidacy2079.SCConstID}`,
    )
  }

  return (
    <AccordionItem
      className={cn('border-b-0 rounded-lg')}
      key={candidate.CandidateID}
      value={String(candidate.CandidateID)}
    >
      <AccordionTrigger className="hover:no-underline pr-2 py-4 pb-2">
        <div className="flex flex-col w-full">
          <div className="flex items-start gap-2">
            <img
              src={`https://result.election.gov.np/Images/Candidate/${candidate.CandidateID}.jpg`}
              alt={candidate.CandidateName}
              className="size-14 object-cover rounded-lg"
            />
            <div className="flex-1 flex justify-between items-center gap-2">
              <div className="flex flex-col flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-gray-900 text-base">
                    {candidate.CandidateName}
                  </h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  {candidate.PoliticalPartyName}
                </p>
              </div>
            </div>
          </div>
          {candidacy2079 && (
            <div className="mt-1 rounded flex items-center border border-blue-500 border-dashed px-2 py-1">
              <Button
                onClick={handleCandidacyClick}
                variant="link"
                className="p-0 leading-none h-auto"
              >
                {candidacy2079.DistrictName}-{candidacy2079.SCConstID}
              </Button>
              <span className="font-medium text-sm">
                &nbsp;
                {candidacy2079.Remarks === 'Elected' ? 'Winner' : 'Candidate'}
                &nbsp;for 2079
              </span>
            </div>
          )}
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Age:</span> {candidate.AGE_YR} (
            {candidate.Gender})
          </p>
          <p>
            <span className="font-medium">Education:</span>
            {candidate.QUALIFICATION}
          </p>
          {candidate.FATHER_NAME && (
            <p>
              <span className="font-medium">Father:</span>
              {candidate.FATHER_NAME}
            </p>
          )}
          {candidate.SPOUCE_NAME && (
            <p>
              <span className="font-medium">Spouse:</span>
              {candidate.SPOUCE_NAME}
            </p>
          )}
          {candidate.ADDRESS && (
            <p>
              <span className="font-medium">Address:</span> {candidate.ADDRESS}
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

const CandidateCard2079 = ({
  candidate,
  setSelectedConstituencyCode,
  setActiveTab,
  winnerVotes,
}: {
  candidate: Candidate2079
  setSelectedConstituencyCode: Dispatch<SetStateAction<string | null>>
  setActiveTab: Dispatch<SetStateAction<string>>
  winnerVotes: number
}) => {
  // Find out where this candidate is giving their candidacy in 2082 elections
  const candidacy2082 = candidates2082.find(
    (candidate2082) =>
      candidate2082.CandidateName === candidate.CandidateName &&
      candidate2082.FATHER_NAME === candidate.FATHER_NAME &&
      candidate2082.CTZDIST === candidate.CTZDIST,
  )

  const handleCandidacyClick = () => {
    if (!candidacy2082) return
    setActiveTab('2082')
    setSelectedConstituencyCode(
      `${candidacy2082.DistrictCd}-${candidacy2082.SCConstID}`,
    )
  }

  const progressValue = winnerVotes
    ? (candidate.TotalVoteReceived / winnerVotes) * 100
    : 0

  const partyColor = parties[candidate.SymbolID]?.color || '#000000'

  return (
    <AccordionItem
      className={cn(
        'border-b-0 rounded-lg',
        candidate.Remarks === 'Elected' && 'bg-green-50 border-green-200',
      )}
      key={candidate.CandidateID}
      value={String(candidate.CandidateID)}
    >
      <AccordionTrigger className="hover:no-underline pr-2 py-4 pb-2">
        <div className="flex flex-col w-full gap-1">
          <div className="flex items-start gap-2">
            <img
              src={`https://result.election.gov.np/Images/Candidate/${candidate.CandidateID}.jpg`}
              alt={candidate.CandidateName}
              className="size-14 object-cover rounded-lg"
            />
            <div className="flex-1 flex justify-between items-center gap-2">
              <div className="flex flex-col flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-gray-900 text-base">
                    {candidate.CandidateName}
                  </h4>
                  {candidate.Remarks === 'Elected' && (
                    <span className="text-xs self-start bg-green-600 text-white px-2 py-1 rounded-full">
                      Elected
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {candidate.PoliticalPartyName}
                </p>
              </div>
              <div className="flex gap-6">
                <span className="text-xl">
                  {candidate.TotalVoteReceived.toLocaleString()}
                </span>
                <img
                  src={`https://result.election.gov.np/Images/Symbols/${candidate.SymbolID}.jpg`}
                  className="size-8 object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
          {candidacy2082 && (
            <div className="mt-1 rounded flex items-center border border-blue-500 border-dashed px-2 py-1">
              <Button
                onClick={handleCandidacyClick}
                variant="link"
                className="p-0 leading-none h-auto"
              >
                {candidacy2082.DistrictName}-{candidacy2082.SCConstID}
              </Button>
              <span className="font-medium text-sm">
                &nbsp;Candidate for 2082
              </span>
            </div>
          )}
          {progressValue && progressValue !== 100 && (
            <Progress
              className="h-0.5 bg-primary/5"
              indicatorStyle={{ backgroundColor: partyColor }}
              value={progressValue}
            />
          )}
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Age:</span> {candidate.Age} (
            {candidate.Gender})
          </p>
          <p>
            <span className="font-medium">Education:</span>{' '}
            {candidate.QUALIFICATION}
          </p>
          {candidate.FATHER_NAME && (
            <p>
              <span className="font-medium">Father:</span>{' '}
              {candidate.FATHER_NAME}
            </p>
          )}
          {candidate.SPOUCE_NAME && (
            <p>
              <span className="font-medium">Spouse:</span>{' '}
              {candidate.SPOUCE_NAME}
            </p>
          )}
          {candidate.ADDRESS && (
            <p>
              <span className="font-medium">Address:</span> {candidate.ADDRESS}
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}
