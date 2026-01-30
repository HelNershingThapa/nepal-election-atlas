import { useEffect, useState } from 'react'
import type { RawCandidate } from '@/types/results'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import previousResults from '@/data/previous-results.json'
import candidates2082 from '@/data/candidates-2082.json'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

type PartyWin = {
  partyName: string
  constituenciesWon: number
  percentage: number
  SymbolID: number
}

type ConstituencyResult = {
  constituencyId: string
  electedCandidate: string
  party: string
  votes: number
  allCandidates: Array<RawCandidate>
}

type Candidate2082 = {
  CandidateID: number
  CandidateName: string
  AGE_YR: number
  Gender: string
  PoliticalPartyName: string
  SYMBOLCODE: number
  SymbolName: string
  DistrictName: string
  SCConstID: number
  ConstName: number
  ADDRESS: string
  FATHER_NAME: string
  QUALIFICATION: string
}

export function DistrictSheet({ districtCode }: { districtCode: number }) {
  const [isOpen, setIsOpen] = useState(districtCode > 0)
  const [activeTab, setActiveTab] = useState('2079')

  useEffect(() => {
    setIsOpen(districtCode > 0)
  }, [districtCode])

  const candidates = previousResults.filter(
    (candidate) => candidate.DistrictCd === districtCode,
  )

  // Get district name from the first candidate
  const districtName = candidates[0]?.DistrictName || `District ${districtCode}`

  // Calculate party wins for this district
  const electedCandidates = candidates.filter(
    (candidate) => candidate.Remarks === 'Elected',
  )

  const partyWins = electedCandidates.reduce(
    (acc: Array<PartyWin>, candidate) => {
      const existingParty = acc.find(
        (p) => p.partyName === candidate.PoliticalPartyName,
      )
      if (existingParty) {
        existingParty.constituenciesWon++
      } else {
        acc.push({
          partyName: candidate.PoliticalPartyName,
          constituenciesWon: 1,
          percentage: 0,
          SymbolID: candidate.SymbolID,
        })
      }
      return acc
    },
    [] as Array<PartyWin>,
  )

  // Calculate percentages
  const totalConstituencies = electedCandidates.length
  partyWins.forEach((party) => {
    party.percentage = (party.constituenciesWon / totalConstituencies) * 100
  })

  // Sort by constituencies won
  partyWins.sort((a, b) => b.constituenciesWon - a.constituenciesWon)

  // Group candidates by constituency
  const constituencyResults = electedCandidates.map((candidate) => {
    const constituencyCandidates = candidates.filter(
      (c) => c.SCConstID === candidate.SCConstID,
    )

    return {
      constituencyId: candidate.SCConstID,
      electedCandidate: candidate.CandidateName,
      party: candidate.PoliticalPartyName,
      votes: candidate.TotalVoteReceived,
      allCandidates: constituencyCandidates,
    }
  })

  // Sort constituency results by constituency ID
  constituencyResults.sort((a, b) =>
    a.constituencyId.localeCompare(b.constituencyId),
  )

  const totalVotes = candidates.reduce(
    (acc, candidate) => acc + candidate.TotalVoteReceived,
    0,
  )

  // Get 2082 candidates for this district
  const candidates2082ForDistrict = candidates2082.filter(
    (candidate: any) => candidate.DistrictName === districtName,
  )

  // Group 2082 candidates by constituency
  const constituencies2082 = candidates2082ForDistrict.reduce(
    (acc: any, candidate: any) => {
      const constId = candidate.SCConstID
      if (!acc[constId]) {
        acc[constId] = []
      }
      acc[constId].push(candidate)
      return acc
    },
    {} as Record<number, any[]>,
  )

  return (
    <Sheet modal={false} open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        className="overflow-y-auto pb-4"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle className="text-lg">{districtName}</SheetTitle>
          <SheetDescription>
            View election results and candidates
          </SheetDescription>
        </SheetHeader>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full px-4"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="2079">2079 Results</TabsTrigger>
            <TabsTrigger value="2082">2082 Candidates</TabsTrigger>
          </TabsList>
          <TabsContent value="2079" className="mt-4">
            <div className="text-sm text-muted-foreground mb-4">
              {totalVotes.toLocaleString()} votes casted
            </div>
            <div className="flex flex-col gap-6">
              {/* Party Wins Summary */}
              <div className="bg-secondary rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-3 text-gray-800">
                  Constituencies Won
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {partyWins.map((party, index) => (
                    <div
                      key={party.partyName}
                      className={`p-3 rounded-lg border flex gap-3 ${
                        index === 0
                          ? 'bg-yellow-50 border-yellow-300'
                          : index === 1
                            ? 'bg-gray-50 border-gray-300'
                            : index === 2
                              ? 'bg-orange-50 border-orange-300'
                              : 'bg-blue-50 border-blue-200'
                      }`}
                    >
                      <div className="flex gap-2 flex-1 min-w-0">
                        <img
                          src={`https://result.election.gov.np/Images/Symbols/${party.SymbolID}.jpg`}
                          className="size-8 rounded-lg"
                        />
                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                          <h4
                            className="font-semibold text-gray-900 truncate"
                            title={party.partyName}
                          >
                            {party.partyName}
                          </h4>
                          <Progress
                            value={
                              (party.constituenciesWon / totalConstituencies) *
                              100
                            }
                          />
                        </div>
                      </div>
                      <span className="text-xl font-semibold">
                        {party.constituenciesWon}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Constituency Results */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-800">
                  Detailed Results by Constituency
                </h3>
                <div className="space-y-4">
                  {constituencyResults.map((result) => (
                    <ConstituencyResult
                      key={result.constituencyId}
                      result={result}
                      districtName={districtName}
                    />
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="2082" className="mt-4">
            <div className="text-sm text-muted-foreground mb-4">
              {candidates2082ForDistrict.length} candidates registered
            </div>
            <div className="space-y-4">
              {Object.keys(constituencies2082)
                .sort((a, b) => Number(a) - Number(b))
                .map((constId) => (
                  <Constituency2082View
                    key={constId}
                    constituencyId={Number(constId)}
                    candidates={constituencies2082[Number(constId)]}
                    districtName={districtName}
                  />
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}

const ConstituencyResult = ({
  result,
  districtName,
}: {
  result: ConstituencyResult
  districtName: string
}) => {
  const totalVotes = result.allCandidates.reduce(
    (acc: number, candidate: RawCandidate) => acc + candidate.TotalVoteReceived,
    0,
  )
  return (
    <div className="border flex flex-col rounded-lg h-96">
      <div className="mb-3 p-3 border-b flex justify-between items-center">
        <h4 className="text-base font-semibold text-gray-900">
          {districtName}&nbsp;-&nbsp;{result.constituencyId}
        </h4>
        <span className="text-sm text-muted-foreground">
          {totalVotes.toLocaleString()} votes
        </span>
      </div>
      <ScrollArea className="space-y-2 px-3 min-h-0 flex-1">
        <div className="flex flex-col gap-2 pb-2">
          {result.allCandidates
            .sort((a, b) => b.TotalVoteReceived - a.TotalVoteReceived)
            .map((candidate) => (
              <CandidateCard
                key={candidate.CandidateID}
                candidate={candidate}
                totalVotes={totalVotes}
              />
            ))}
        </div>
      </ScrollArea>
    </div>
  )
}

const CandidateCard = ({
  candidate,
  totalVotes,
}: {
  candidate: RawCandidate
  totalVotes: number
}) => {
  const percentage = ((candidate.TotalVoteReceived / totalVotes) * 100).toFixed(
    2,
  )
  return (
    <div
      className={cn(
        'flex items-center justify-between p-2 gap-2 rounded-lg bg-gray-50 border',
        candidate.Remarks === 'Elected' && 'bg-green-50 border-green-400',
      )}
    >
      <div className="flex gap-2 flex-1 min-w-0">
        <img
          src={`https://result.election.gov.np/Images/Candidate/${candidate.CandidateID}.jpg`}
          alt={candidate.CandidateName}
          width={64}
          height={64}
          className="size-16 object-cover rounded-md"
        />
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm">
            {candidate.CandidateName}
          </div>
          <div className="text-xs text-muted-foreground">
            {candidate.PoliticalPartyName}
          </div>
          <Progress value={parseFloat(percentage)} />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="text-right flex flex-col">
          <div className="font-semibold text-gray-900 text-sm leading-none">
            {candidate.TotalVoteReceived.toLocaleString()}
          </div>
          <span className="text-[10px] text-muted-foreground leading-none">
            votes
          </span>
        </div>
        <img
          src={`https://result.election.gov.np/Images/Symbols/${candidate.SymbolID}.jpg`}
          className="size-8 object-contain rounded-lg"
        />
      </div>
    </div>
  )
}

const Constituency2082View = ({
  constituencyId,
  candidates,
  districtName,
}: {
  constituencyId: number
  candidates: any[]
  districtName: string
}) => {
  return (
    <div className="border flex flex-col rounded-lg h-96">
      <div className="mb-3 p-3 border-b flex justify-between items-center">
        <h4 className="text-base font-semibold text-gray-900">
          {districtName}&nbsp;-&nbsp;{constituencyId}
        </h4>
        <span className="text-sm text-muted-foreground">
          {candidates.length} candidates
        </span>
      </div>
      <ScrollArea className="space-y-2 px-3 min-h-0 flex-1">
        <div className="flex flex-col gap-2 pb-2">
          {candidates.map((candidate) => (
            <Candidate2082Card
              key={candidate.CandidateID}
              candidate={candidate}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

const Candidate2082Card = ({ candidate }: { candidate: any }) => {
  return (
    <div className="flex items-center justify-between p-2 gap-2 rounded-lg bg-gray-50 border">
      <div className="flex gap-2 flex-1 min-w-0">
        <img
          src={`https://result.election.gov.np/Images/Candidate/${candidate.CandidateID}.jpg`}
          alt={candidate.CandidateName}
          width={64}
          height={64}
          className="size-16 object-cover rounded-md"
        />
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm">
            {candidate.CandidateName}
          </div>
          <div className="text-xs text-muted-foreground">
            {candidate.PoliticalPartyName}
          </div>
          <div className="text-xs text-gray-600">
            Age: {candidate.AGE_YR} • {candidate.QUALIFICATION}
          </div>
        </div>
      </div>
      {/* TODO: Figure out symbol images for 2082 candidates */}
      {/* <img
        src={`https://result.election.gov.np/Images/Symbols/${candidate.SYMBOLCODE}.jpg`}
        className="size-8 object-contain rounded-lg"
        alt={candidate.SymbolName}
      /> */}
    </div>
  )
}
