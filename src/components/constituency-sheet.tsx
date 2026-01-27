import { useEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import candidates2082 from '@/data/candidates-2082.json'
import previousResults from '@/data/previous-results.json'

export function ConstituencySheet({
  selectedConstituencyCode,
  setSelectedConstituencyCode,
}: {
  selectedConstituencyCode: string | null
  setSelectedConstituencyCode: Dispatch<SetStateAction<string | null>>
}) {
  const [activeTab, setActiveTab] = useState('2079')

  const candidates =
    selectedConstituencyCode !== null
      ? previousResults.filter(
          (candidate) =>
            candidate.DistrictCd ===
              Number(selectedConstituencyCode.split('-')[0]) &&
            candidate.SCConstID === selectedConstituencyCode.split('-')[1],
        )
      : []

  const [isOpen, setIsOpen] = useState(candidates.length > 0)

  useEffect(() => {
    setIsOpen(candidates.length > 0)
  }, [candidates])

  // Get district and constituency info from first candidate
  const districtName = candidates[0]?.DistrictName
  const scConstID = candidates[0]?.SCConstID

  // 2082 candidates for this constituency
  const candidates2082ForConstituency = candidates2082.filter(
    (c: any) =>
      c.DistrictName === districtName &&
      String(c.SCConstID) === String(scConstID),
  )

  return (
    <Sheet
      modal={false}
      open={isOpen}
      onOpenChange={(newOpen) => {
        if (!newOpen) {
          setSelectedConstituencyCode(null)
        }
        setIsOpen(newOpen)
      }}
    >
      <SheetContent
        className="overflow-y-auto pb-4"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle className="text-lg">
            Constituency {districtName}-{scConstID}
          </SheetTitle>
          <SheetDescription className="sr-only">
            List of candidates
          </SheetDescription>
        </SheetHeader>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full mt-4 px-4"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="2079">2079 Results</TabsTrigger>
            <TabsTrigger value="2082">2082 Candidates</TabsTrigger>
          </TabsList>
          <TabsContent value="2079" className="mt-4">
            <div className="flex flex-col gap-4 px-0 pb-6">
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
                        <span className="font-medium">Age:</span>{' '}
                        {candidate.Age} ({candidate.Gender})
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
          </TabsContent>
          <TabsContent value="2082" className="mt-4">
            <div className="flex flex-col gap-4 px-0 pb-6">
              {candidates2082ForConstituency.length === 0 ? (
                <div className="text-muted-foreground text-center">
                  No candidates registered for 2082.
                </div>
              ) : (
                candidates2082ForConstituency.map(
                  (candidate: any, index: number) => (
                    <div
                      key={`${candidate.CandidateID}-${index}`}
                      className="p-3 rounded-lg border bg-gray-50 border-gray-200"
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
                        {/* <img
                        src={`https://result.election.gov.np/Images/Symbols/${candidate.SYMBOLCODE}.jpg`}
                        className="size-8 object-contain rounded-lg"
                        alt={candidate.SymbolName}
                      /> */}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <span className="font-medium">Party:</span>{' '}
                          {candidate.PoliticalPartyName}
                        </p>
                        <p>
                          <span className="font-medium">Age:</span>{' '}
                          {candidate.AGE_YR} ({candidate.Gender})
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
                        {candidate.ADDRESS && (
                          <p>
                            <span className="font-medium">Address:</span>{' '}
                            {candidate.ADDRESS}
                          </p>
                        )}
                      </div>
                    </div>
                  ),
                )
              )}
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
