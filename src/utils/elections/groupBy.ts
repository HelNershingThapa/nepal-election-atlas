import type { Candidate } from '@/types/elections'

export function groupByConstituency(candidates: Candidate[]) {
  const map = new Map<string, Candidate[]>()

  for (const c of candidates) {
    if (!map.has(c.constituencyId)) {
      map.set(c.constituencyId, [])
    }
    map.get(c.constituencyId)!.push(c)
  }

  return map
}

export function groupByDistrict(candidates: Candidate[]) {
  const map = new Map<string, Candidate[]>()
  for (const c of candidates) {
    const arr = map.get(c.constituencyId.split('-')[0]) ?? []
    arr.push(c)
    map.set(c.constituencyId.split('-')[0], arr)
  }
  return map
}
