import { useNavigate } from '@tanstack/react-router'
import type { Dispatch, SetStateAction } from 'react'
import type { ElectionCandidate } from '@/types/elections'
import { parties } from '@/data/constants'
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { getDistrictName } from '@/utils/miscellaneous'

export const CandidateCard = ({
  candidate,
  setActiveTab,
  winnerVotes,
  candidates82,
}: {
  candidate: ElectionCandidate
  setActiveTab: Dispatch<SetStateAction<string>>
  winnerVotes: number
  candidates82: Array<ElectionCandidate>
}) => {
  const navigate = useNavigate()
  // Find out where this candidate is giving their candidacy in 2082 elections
  const candidacy2082 = candidates82.find(
    (candidate2082) =>
      candidate2082.name === candidate.name &&
      candidate2082.fatherName === candidate.fatherName &&
      candidate2082.citizenshipDistrict === candidate.citizenshipDistrict,
  )

  const handleCandidacyClick = () => {
    const districtName = getDistrictName(candidacy2082?.districtCode || 0)
    if (!candidacy2082) return
    setActiveTab('2082')
    navigate({
      to: '/$mode/$year/constituency/$slug',
      params: (prev) => ({
        ...prev,
        slug: `${districtName}-${candidacy2082.constituencyNumber}`,
      }),
    })
  }

  const progressValue = winnerVotes ? (candidate.votes / winnerVotes) * 100 : 0

  const partyColor = parties[candidate.partyId]?.color || '#000000'

  return (
    <AccordionItem
      className={cn(
        'border-b-0 rounded-lg',
        candidate.isElected && 'bg-green-50 border-green-200',
      )}
      value={String(candidate.id)}
    >
      <AccordionTrigger className="hover:no-underline pr-2 py-4 pb-2">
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
              <Button
                onClick={handleCandidacyClick}
                variant="link"
                className="p-0 leading-none h-auto"
              >
                {candidacy2082.districtCode}-{candidacy2082.constituencyNumber}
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
