// Types deduced from previousResults data structure
export type Candidate = {
  CandidateName: string
  Gender: string
  Age: number
  PartyID: number
  SymbolID: number
  SymbolName: string
  CandidateID: number
  StateName: string
  PoliticalPartyName: string
  ElectionPost: string | null
  DistrictCd: number
  DistrictName: string
  State: number
  SCConstID: string
  CenterConstID: string | null
  SerialNo: number
  TotalVoteReceived: number
  CastedVote: number
  TotalVoters: number
  Rank: string
  Remarks: string | null
  Samudaya: string | null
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
