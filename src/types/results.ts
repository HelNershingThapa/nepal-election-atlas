import type candidates2082 from '@/data/candidates-2082.json'
import type candidates2079 from '@/data/previous-results.json'

export type RawCandidate = Candidate2079 | Candidate2082

export type Candidate2082 = (typeof candidates2082)[number]
export type Candidate2079 = (typeof candidates2079)[number]

type RawCandidate2079 = {
  CandidateName: string
  Gender: string
  Age: number
  PartyID: number
  SymbolID: number
  SymbolName: string
  CandidateID: number
  StateName: string
  PoliticalPartyName: string
  ElectionPost: null
  DistrictCd: number
  DistrictName: string
  State: number
  SCConstID: string
  CenterConstID: null
  SerialNo: number
  TotalVoteReceived: number
  CastedVote: number
  TotalVoters: number
  Rank: string
  Remarks: string
  Samudaya: null
  DOB: string
  CTZDIST: string
  FATHER_NAME: string
  SPOUCE_NAME: string
  QUALIFICATION: string
  EXPERIENCE: string
  OTHERDETAILS: string
  NAMEOFINST: string
  ADDRESS: string
}
