import * as React from 'react'
import { useNavigate } from '@tanstack/react-router'
import Fuse from 'fuse.js'
import { SearchIcon } from 'lucide-react'
import type { ResultCandidate } from '@/types/elections'
import { SidebarSheet } from '@/components/sidebar-sheet'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { MAP_YEARS, getElection, isMapYear } from '@/domain/elections'
import constituencies from '@/data/constituencies.json'
import { getDistrictName } from '@/utils/miscellaneous'

const options = {
  includeScore: true,
  threshold: 0.2, // 0.0 = exact match, 1.0 = match anything. 0.2 is ideal
  ignoreLocation: true, // Searches the entire string, not just the beginning
  shouldSort: true, // Sort by score
  minMatchCharLength: 2, // Minimum characters before matching
  useExtendedSearch: true,
  keys: ['nameEn', 'name'],
}

const districtFuseOptions = {
  includeScore: true,
  threshold: 0.2,
  shouldSort: true, // Sort by score
  minMatchCharLength: 2, // Minimum characters before matching
  keys: ['DistrictName_EN', 'DistrictName_NP'],
}

const candidatesFuse = new Fuse(
  MAP_YEARS.flatMap((year) => getElection(year).candidates),
  options,
)

const constituenciesFuse = new Fuse(constituencies, districtFuseOptions)

interface SearchProps {
  sidebarContent?: React.ReactNode
}

export function Search({ sidebarContent }: SearchProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const candidatesResults = candidatesFuse.search(query).slice(0, 10)
  const constituenciesResults = constituenciesFuse.search(query).slice(0, 10)
  const navigate = useNavigate()

  // Toggle the menu when ⌘K is pressed
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((newOpen) => !newOpen)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const handleCandidateSelect = (candidate: ResultCandidate) => {
    const districtName = getDistrictName(candidate.districtCode)
    navigate({
      to: '/$mode/$year/constituency/$slug',
      params: (prev) => ({
        ...prev,
        // Open the Election this Candidacy belongs to.
        ...(isMapYear(candidate.year) && { year: String(candidate.year) }),
        slug: `${districtName}-${candidate.constituencyNumber}`,
      }),
    })
    setOpen(false)
  }

  const handleConstituencySelect = (
    constituency: (typeof constituencies)[0],
  ) => {
    navigate({
      to: '/$mode/$year/constituency/$slug',
      params: (prev) => ({
        ...prev,
        slug: `${constituency.DistrictName_EN}-${constituency.ConstituencyNo}`,
      }),
    })
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4 w-full md:w-auto">
      <div className="relative">
        <Button
          size="lg"
          onClick={() => setOpen(true)}
          variant="outline"
          className="pr-10 w-full md:w-auto rounded-full justify-start has-[>svg]:px-4 has-[>svg]:pr-6"
        >
          <SearchIcon className="invisible md:visible" />
          Search...
        </Button>
        <SidebarSheet>{sidebarContent}</SidebarSheet>
      </div>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search candidates and districts..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {query && <CommandEmpty>No results found.</CommandEmpty>}
            {constituenciesResults.length > 0 && (
              <CommandGroup heading="Constituencies">
                {constituenciesResults.map(({ item: constituency }) => (
                  <CommandItem
                    key={`${constituency.DistrictID}-${constituency.ConstituencyNo}`}
                    onSelect={() => handleConstituencySelect(constituency)}
                  >
                    <div className="flex flex-col w-full gap-1">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 flex justify-between items-center gap-2">
                          <div className="flex flex-col flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-gray-900 text-base">
                                {`${constituency.DistrictName_NP}-${constituency.ConstituencyNo}`}
                              </h4>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {candidatesResults.length > 0 && (
              <CommandGroup heading="Candidates">
                {candidatesResults.map(({ item: candidate }) => (
                  <CommandItem
                    key={candidate.id}
                    onSelect={() => handleCandidateSelect(candidate)}
                  >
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
                            <i className="text-xs text-muted-foreground">
                              {candidate.districtName}-
                              {candidate.constituencyNumber}&nbsp;
                              {candidate.isElected ? 'Winner' : 'Candidate'}
                              &nbsp;
                              {candidate.year}
                            </i>
                          </div>
                          <div className="flex gap-6">
                            <img
                              src={`https://result.election.gov.np/Images/symbol-hor-pa/${candidate.partyId}.jpg`}
                              className="size-8 object-contain rounded-lg"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
