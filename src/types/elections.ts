export type Candidate = {
  id: number
  name: string
  gender: string
  fatherName: string
  age: number
  partyName: string
  partyId: string
  constituencyId: string
  votes?: number
  qualification: string
  districtCode: number
  constituencyNumber: number
  institutionName: string | null
  experience: string | null
  otherDetails: string | null
  address: string | null
  citizenshipDistrict: string | null
  isElected: boolean
  spouseName: string
  year?: number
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

// {
//   CandidateID: number
//   CandidateName: string
//   AGE_YR: number
//   Gender: string
//   PoliticalPartyName: string
//   SYMBOLCODE: number
//   SymbolName: string
//   CTZDIST: string
//   DistrictName: string
//   StateName: string
//   STATE_ID: number
//   SCConstID: number
//   ConstName: number
//   TotalVoteReceived: number
//   R: number
//   E_STATUS: null
//   DOB: number
//   FATHER_NAME: string
//   SPOUCE_NAME: string
//   QUALIFICATION: string
//   NAMEOFINST: string
//   EXPERIENCE: string
//   OTHERDETAILS: string
//   ADDRESS: string
//   DistrictCd: number
// }
