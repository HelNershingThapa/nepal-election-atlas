import type { Party } from '@/domain/parties'

export type ConstituencyId = `${number}-${number}`

/** A Candidate standing in one Constituency in one Election. */
export type ResultCandidate = {
  id: number
  name: string
  nameEn?: string
  gender: string
  fatherName: string
  age: number
  party: Party
  partyName: string
  /** The Party symbol code for this Election; not stable across Elections. */
  partyId: number
  constituencyId: string
  qualification: string
  districtCode: number
  constituencyNumber: number
  institutionName: string | null
  experience: string | null
  otherDetails: string | null
  districtName: string
  address: string | null
  citizenshipDistrict: string | null
  isElected: boolean
  spouseName: string
  votes: number
  year: number
}

export type ConstituencySummary = {
  constituencyId: string
  winnerParty: string
  winnerVotes: number
  runnerUpVotes: number
  marginVotes: number
  marginPct: number
  totalVotes: number
}

/** A Party's PR votes in one Constituency in one Election. */
export type ElectionParty = {
  constituencyId: string
  party: Party
  /** The Party symbol code for this Election; not stable across Elections. */
  partyId: number
  partyName: string
  votes: number
  districtCode: number
  constituencyNumber: number
  year: number
}
