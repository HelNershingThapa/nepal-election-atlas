export function groupByConstituency<T extends { constituencyId: string }>(
  candidates: Array<T>,
) {
  const map = new Map<string, Array<T>>()

  for (const c of candidates) {
    if (!map.has(c.constituencyId)) {
      map.set(c.constituencyId, [])
    }
    map.get(c.constituencyId)!.push(c)
  }

  return map
}

export function groupByDistrict<T extends { districtCode: number }>(
  candidates: T[],
) {
  const map = new Map<number, T[]>()
  for (const c of candidates) {
    const arr = map.get(c.districtCode) ?? []
    arr.push(c)
    map.set(c.districtCode, arr)
  }
  return map
}
