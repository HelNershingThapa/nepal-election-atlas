export type ConstituencyId = `${number}-${number}`

export type BaseCandidate = {
  id: number
  name: string
  gender: string
  fatherName: string
  age: number
  partyName: string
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
  year?: number
}

export type ResultCandidate = BaseCandidate & {
  votes: number
}

export type UpcomingCandidate = BaseCandidate & {
  votes?: undefined
}

export type ElectionCandidate = ResultCandidate | UpcomingCandidate

export type ConstituencySummary = {
  constituencyId: string
  winnerParty: string
  winnerVotes: number
  runnerUpVotes: number
  marginVotes: number
  marginPct: number
  totalVotes: number
}

export type ElectionParty = {
  constituencyId: string
  partyId: number
  partyName: string
  votes: number
  districtCode: number
  constituencyNumber: number
  year?: number
}
