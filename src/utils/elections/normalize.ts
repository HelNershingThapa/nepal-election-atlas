import type { Candidate } from '@/types/elections'
import type { RawCandidate } from '@/types/results'

export function normalizeCandidates(
  raw: RawCandidate[],
  year: number,
): Candidate[] {
  return raw.map((candidate) => ({
    // 👇 Joining district name and constituency
    constituencyId: `${candidate.DistrictCd}-${candidate.SCConstID}`,
    id: candidate.CandidateID,
    name: candidate.CandidateName,
    partyId: candidate.SymbolID,
    votes: Number(candidate.TotalVoteReceived),
    partyName: candidate.PoliticalPartyName,
    fatherName: candidate.FATHER_NAME,
    age: candidate?.Age || candidate.AGE_YR,
    qualification: candidate.QUALIFICATION,
    districtCode: candidate.DistrictCd,
    constituencyNumber: Number(candidate.SCConstID),
    institutionName: candidate?.NAMEOFINST || null,
    experience: candidate?.EXPERIENCE || null,
    otherDetails: candidate?.OTHERDETAILS || null,
    address: candidate.ADDRESS || '',
    gender: candidate.Gender,
    citizenshipDistrict: candidate.CTZDIST || '',
    isElected: candidate.Remarks === 'Elected',
    spouseName: candidate?.SPOUCE_NAME || '',
    year,
  }))
}
