import type { ElectionParty, ResultCandidate } from '@/types/elections'
import { getParty } from '@/domain/parties'

export function normalizeCandidates(
  raw: RawCandidate[],
  year: number,
): ResultCandidate[] {
  return raw.map((candidate) => {
    const constituencyNumber = candidate.SCConstID
      ? Number(candidate.SCConstID)
      : Number(candidate.F_CONST)
    return {
      // 👇 Joining district name and constituency
      constituencyId: `${candidate.DistrictCd}-${constituencyNumber}`,
      id: candidate.CandidateID || candidate.OBJECTID,
      name: candidate.CandidateName,
      nameEn: candidate.CandidateName_EN,
      party: getParty({
        year,
        symbolCode: candidate.SymbolID,
        name: candidate.PoliticalPartyName,
      }),
      partyId: candidate.SymbolID,
      votes: Number(candidate.TotalVoteReceived),
      partyName: candidate.PoliticalPartyName,
      fatherName: candidate.FATHER_NAME ?? '',
      age: candidate?.Age || candidate.AGE_YR,
      qualification: candidate.QUALIFICATION,
      districtCode: candidate.DistrictCd,
      constituencyNumber,
      institutionName: candidate?.NAMEOFINST || null,
      experience: candidate?.EXPERIENCE || null,
      otherDetails: candidate?.OTHERDETAILS || null,
      districtName: candidate.DistrictName,
      address: candidate.ADDRESS || '',
      gender: candidate.Gender,
      citizenshipDistrict: candidate.CTZDIST || '',
      isElected: candidate.Remarks
        ? candidate.Remarks === 'Elected'
        : candidate.Status === 'Elected',
      spouseName: candidate?.SPOUCE_NAME || '',
      year,
    }
  })
}

export const normalizeParties = (
  rawParty: RawParty[],
  year: number,
): ElectionParty[] => {
  return rawParty.map((party) => {
    return {
      constituencyId: `${party.DistrictCd}-${party.CenterConstID}`,
      party: getParty({
        year,
        symbolCode: party.SymbolID,
        name: party.PoliticalPartyName,
      }),
      partyId: party.SymbolID,
      partyName: party.PoliticalPartyName,
      votes: party.TotalVoteReceived,
      districtCode: party.DistrictCd,
      constituencyNumber: Number(party.CenterConstID),
      year,
    }
  })
}

type RawCandidate = {
  CandidateName: string
  CandidateName_EN: string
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
  FATHER_NAME?: string
  SPOUCE_NAME: string
  QUALIFICATION: string
  EXPERIENCE: string
  OTHERDETAILS: string
  NAMEOFINST: string
  ADDRESS: string
  PoliticalPartyName_EN: string
  DistrictName_EN: string
}

type RawParty = {
  SerialNo: number
  PartyID: number
  SymbolID: number
  SymbolName: string
  PoliticalPartyName: string
  DistrictCd: number
  DistrictName: string | null
  StateID: number
  SCConstID: number
  CenterConstID: number
  OrderID: number
  TotalVoteReceived: number
}
