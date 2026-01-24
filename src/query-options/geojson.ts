import { queryOptions } from '@tanstack/react-query'

export const provincesQueryOptions = queryOptions({
  queryKey: ['geojson', 'provinces'],
  queryFn: async () => {
    const res = await fetch('/election/JSONFiles/JSONMap/geojson/Province.json')
    return await res.json()
  },
})

export const provinceDetailsQueryOptions = (provinceCode: number | null) =>
  queryOptions({
    queryKey: ['geojson', 'province', provinceCode],
    queryFn: async () => {
      const res = await fetch(
        `/election/JSONFiles/JSONMap/geojson/District/STATE_C_${provinceCode}.json`,
      )
      const data = await res.json()
      return data
    },
    enabled: !!provinceCode,
  })

export const districtDetailsQueryOptions = (districtCode: number | null) =>
  queryOptions({
    queryKey: ['geojson', 'district', districtCode],
    queryFn: async () => {
      const res = await fetch(
        `/election/JSONFiles/JSONMap/geojson/LL/DCODE_${districtCode}.json`,
      )
      const data = await res.json()
      return data
    },
    enabled: !!districtCode,
  })

export const previousResultsQueryOptions = queryOptions({
  queryKey: ['previous-results'],
  queryFn: async () => {
    const res = await fetch('/results')
    const data = await res.text()
    return JSON.parse(data)
  },
})
