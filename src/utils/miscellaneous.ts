import constituencies from '@/data/constituencies.json'

export const getDistrictName = (districtId: number | string): string => {
  const district = constituencies.find(
    (constituency) => constituency.DistrictID === Number(districtId),
  )
  return district ? district.DistrictName_EN : 'Unknown District'
}

export const getDistrictId = (districtName: string): number => {
  const constituencyRes = constituencies.find(
    (constituency) =>
      constituency.DistrictName_EN.toLowerCase() === districtName.toLowerCase(),
  )
  return constituencyRes ? constituencyRes.DistrictID : -1
}
