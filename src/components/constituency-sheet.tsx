import { useEffect, useState } from 'react'
import type { Candidate } from '@/types/results'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

export function Candidates({ candidates }: { candidates: Array<Candidate> }) {
  const [isOpen, setIsOpen] = useState(candidates.length > 0)

  useEffect(() => {
    setIsOpen(candidates.length > 0)
  }, [candidates])

  return (
    <Sheet modal={false} open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        className="overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle className="text-lg">
            Candidates {candidates[0].DistrictName}-{candidates[0].SCConstID}
          </SheetTitle>
          <SheetDescription className="sr-only">
            List of candidates
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 px-4 pb-6">
          {candidates
            .sort((a: any, b: any) => Number(a.Rank) - Number(b.Rank))
            .map((candidate: any, index: number) => (
              <div
                key={`${candidate.CandidateID}-${index}`}
                className={`p-3 rounded-lg border ${
                  candidate.Remarks === 'Elected'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start mb-2 gap-2">
                  <img
                    src={`https://result.election.gov.np/Images/Candidate/${candidate.CandidateID}.jpg`}
                    alt={candidate.CandidateName}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <h4 className="font-semibold text-gray-900">
                    {candidate.CandidateName}
                  </h4>
                  <img
                    src={`https://result.election.gov.np/Images/Symbols/${candidate.SymbolID}.jpg`}
                    className="size-8 object-contain rounded-lg"
                  />
                  {candidate.Remarks === 'Elected' && (
                    <span className="text-xs bg-green-600 text-white px-2 py-1 rounded-full">
                      Elected
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <span className="font-medium">Party:</span>{' '}
                    {candidate.PoliticalPartyName}
                  </p>
                  <p>
                    <span className="font-medium">Age:</span> {candidate.Age} (
                    {candidate.Gender})
                  </p>
                  <p>
                    <span className="font-medium">Votes:</span>{' '}
                    {candidate.TotalVoteReceived.toLocaleString()}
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
                      <span className="font-medium">Address:</span>{' '}
                      {candidate.ADDRESS}
                    </p>
                  )}
                </div>
              </div>
            ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
