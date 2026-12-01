import genderRaw from '@/data/raw/demo_gender.json'
import ageRaw from '@/data/raw/demo_age.json'
import type { AgeDemography, GenderDemography } from '@/types/demography'

const gender = genderRaw as GenderDemography[]
const age = ageRaw as AgeDemography[]

export function getGenderDemography(
  districtId: number,
  constituencyId: number,
) {
  return gender.find(
    (d) => d.DistrictCd === districtId && d.F_CONST === constituencyId,
  )
}

export function getAgeDemography(districtId: number, constituencyId: number) {
  return age.find(
    (d) => d.DistrictCd === districtId && d.F_CONST === constituencyId,
  )
}
