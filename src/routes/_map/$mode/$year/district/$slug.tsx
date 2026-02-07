import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import type {
  ElectionParty,
  ResultCandidate,
  UpcomingCandidate,
} from '@/types/elections'
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { getDistrictId } from '@/utils/miscellaneous'
import { ELECTION_2079, ELECTION_2082, PARTIES_2079 } from '@/domain/elections'
import { ProportionalRepresentation } from '@/components/proportional-representation'

export const Route = createFileRoute('/_map/$mode/$year/district/$slug')({
  loader: ({ params }) => {
    const districtId = getDistrictId(params.slug)
    return {
      candidates82ByDistrict: ELECTION_2082.byDistrict,
      candidates79ByDistrict: ELECTION_2079.byDistrict,
      districtId,
      parties: PARTIES_2079.byDistrict.get(districtId),
    }
  },
  head: ({ params }) => {
    return {
      meta: [
        {
          title: `${params.slug} · ${params.mode.toUpperCase()} · ${params.year} | Nepal Election Atlas`,
        },
      ],
    }
  },
  component: DistrictRoute,
})

function DistrictRoute() {
  const { mode } = Route.useParams()
  if (mode === 'pr') {
    return <DistrictPR />
  }

  return <DistrictFPTP />
}

function DistrictPR() {
  const { slug: districtName } = Route.useParams()
  const { parties } = Route.useLoaderData()
  const aggregatedParties = (parties ?? []).reduce(
    (acc: Record<number, ElectionParty>, party) => {
      const existingParty = acc[party.partyId]
      if (existingParty) {
        existingParty.votes += party.votes
        return acc
      }
      acc[party.partyId] = { ...party }
      return acc
    },
    {},
  )
  const aggregatedPartiesList = Object.values(aggregatedParties)

  return (
    <SheetHeader>
      <SheetTitle className="text-lg">{districtName}</SheetTitle>
      <SheetDescription>
        Proportional representation results are not available at the district
        level. Please refer to the party list results for overall performance.
      </SheetDescription>
      <ProportionalRepresentation parties={aggregatedPartiesList} />
    </SheetHeader>
  )
}

function DistrictFPTP() {
  const { slug: districtName } = Route.useParams()
  const { candidates79ByDistrict, districtId } = Route.useLoaderData()
  const districtCandidates = candidates79ByDistrict.get(districtId) || []
  const [activeTab, setActiveTab] = useState('2079')

  // Calculate party wins for this district
  const electedDistrictCandidates = districtCandidates.filter(
    (candidate) => candidate.isElected,
  )

  const partyWins = electedDistrictCandidates.reduce(
    (acc: Array<PartyWin>, candidate) => {
      const existingParty = acc.find((p) => p.partyName === candidate.partyName)
      if (existingParty) {
        existingParty.constituenciesWon++
      } else {
        acc.push({
          partyName: candidate.partyName,
          constituenciesWon: 1,
          percentage: 0,
          partyId: candidate.partyId,
        })
      }
      return acc
    },
    [],
  )

  // Calculate percentages
  const totalConstituencies = electedDistrictCandidates.length
  partyWins.forEach((party) => {
    party.percentage = (party.constituenciesWon / totalConstituencies) * 100
  })

  // Sort by constituencies won
  partyWins.sort((a, b) => b.constituenciesWon - a.constituenciesWon)

  // Group candidates by constituency
  const constituencyResults = electedDistrictCandidates.map((candidate) => {
    const constituencyCandidates = districtCandidates.filter(
      (c) => c.constituencyNumber === candidate.constituencyNumber,
    )

    return {
      constituencyId: candidate.constituencyNumber,
      electedCandidate: candidate.name,
      party: candidate.partyName,
      votes: candidate.votes,
      allCandidates: constituencyCandidates,
    }
  })

  const totalVotes = districtCandidates.reduce(
    (acc, candidate) => acc + candidate.votes,
    0,
  )

  return (
    <>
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
                        src={`https://result.election.gov.np/Images/Symbols/${party.partyId}.jpg`}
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
          <TabContent2082 districtName={districtName} />
        </TabsContent>
      </Tabs>
    </>
  )
}

const TabContent2082 = ({ districtName }: { districtName: string }) => {
  const { candidates82ByDistrict, districtId } = Route.useLoaderData()
  const districtCandidates =
    candidates82ByDistrict.get(Number(districtId)) || []

  // Group 2082 candidates by constituency
  const constituencies2082 = districtCandidates.reduce(
    (acc: any, candidate: any) => {
      const constNumber = candidate.constituencyNumber
      if (!acc[constNumber]) {
        acc[constNumber] = []
      }
      acc[constNumber].push(candidate)
      return acc
    },
    {} as Record<number, UpcomingCandidate[]>,
  )

  return (
    <div>
      <div className="text-sm text-muted-foreground mb-4">
        {districtCandidates.length} candidates registered
      </div>
      <div className="space-y-4">
        {Object.keys(constituencies2082)
          .sort((a, b) => Number(a) - Number(b))
          .map((constNumber) => (
            <Constituency2082Card
              key={constNumber}
              constituencyId={Number(constNumber)}
              candidates={constituencies2082[Number(constNumber)]}
              districtName={districtName}
            />
          ))}
      </div>
    </div>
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
    (acc: number, candidate: ResultCandidate) => acc + candidate.votes,
    0,
  )

  return (
    <div className="border flex flex-col rounded-lg h-96">
      <div className="mb-3 p-3 border-b flex justify-between items-center">
        <h4 className="text-base font-semibold text-gray-900">
          <Link
            to="/$mode/$year/constituency/$slug"
            className="hover:underline underline-offset-1"
            params={(prev) => ({
              ...prev,
              slug: `${districtName}-${result.constituencyId}`,
            })}
          >
            {districtName}&nbsp;-&nbsp;{result.constituencyId}
          </Link>
        </h4>
        <span className="text-sm text-muted-foreground">
          {totalVotes.toLocaleString()} votes
        </span>
      </div>
      <ScrollArea className="space-y-2 px-3 min-h-0 flex-1">
        <div className="flex flex-col gap-2 pb-2">
          {result.allCandidates
            .sort((a, b) => b.votes - a.votes)
            .map((candidate) => (
              <CandidateCard
                key={candidate.id}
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
  candidate: ResultCandidate
  totalVotes: number
}) => {
  const percentage = ((candidate.votes / totalVotes) * 100).toFixed(2)
  return (
    <div
      className={cn(
        'flex items-center justify-between p-2 gap-2 rounded-lg bg-gray-50 border',
        candidate.isElected && 'bg-green-50 border-green-400',
      )}
    >
      <div className="flex gap-2 flex-1 min-w-0">
        <img
          src={`https://result.election.gov.np/Images/Candidate/${candidate.id}.jpg`}
          alt={candidate.name}
          width={64}
          height={64}
          className="size-16 object-cover rounded-md"
        />
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm">
            {candidate.name}
          </div>
          <div className="text-xs text-muted-foreground">
            {candidate.partyName}
          </div>
          <Progress value={parseFloat(percentage)} />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="text-right flex flex-col">
          <div className="font-semibold text-gray-900 text-sm leading-none">
            {candidate.votes.toLocaleString()}
          </div>
          <span className="text-[10px] text-muted-foreground leading-none">
            votes
          </span>
        </div>
        <img
          src={`https://result.election.gov.np/Images/Symbols/${candidate.partyId}.jpg`}
          className="size-8 object-contain rounded-lg"
        />
      </div>
    </div>
  )
}

const Constituency2082Card = ({
  constituencyId,
  candidates,
  districtName,
}: {
  constituencyId: number
  candidates: UpcomingCandidate[]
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
          {candidates
            .sort((a, b) => a.partyId - b.partyId)
            .map((candidate) => (
              <Candidate2082Card key={candidate.id} candidate={candidate} />
            ))}
        </div>
      </ScrollArea>
    </div>
  )
}

const Candidate2082Card = ({ candidate }: { candidate: UpcomingCandidate }) => {
  return (
    <div className="flex items-center justify-between p-2 gap-2 rounded-lg bg-gray-50 border">
      <div className="flex gap-2 flex-1 min-w-0">
        <img
          src={`https://result.election.gov.np/Images/Candidate/${candidate.id}.jpg`}
          alt={candidate.name}
          width={64}
          height={64}
          className="size-16 object-cover rounded-md"
        />
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm">
            {candidate.name}
          </div>
          <div className="text-xs text-muted-foreground">
            {candidate.partyName}
          </div>
          <div className="text-xs text-gray-600">
            Age: {candidate.age} • {candidate.qualification}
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

type PartyWin = {
  partyName: string
  constituenciesWon: number
  percentage: number
  partyId: number
}

type ConstituencyResult = {
  constituencyId: string
  electedCandidate: string
  party: string
  votes: number
  allCandidates: Array<ResultCandidate>
}
