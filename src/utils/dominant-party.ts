import type { BaseCandidate } from '@/types/elections'

// Function to calculate dominant party SymbolID for each constituency
export function calculateDominantPartySymbolID(
  candidates:BaseCandidate[]
): number | null {
  const winner = candidates.reduce((prev, current) =>
    (prev.votes || 0) > (current.votes || 0) ? prev : current,
  )

  return winner.partyId
}

// Function to enhance constituency GeoJSON with dominant party SymbolID
export function addDominantPartyToConstituencies(constituencies: any): any {
  return {
    ...constituencies,
    features: constituencies.features.map((feature: any) => {
      const properties = feature.properties || {}
      const districtCode = properties.DCODE
      const constituencyNumber = properties.Constituency

      let dominantPartySymbolID = null

      if (districtCode && constituencyNumber) {
        dominantPartySymbolID = calculateDominantPartySymbolID(
          districtCode,
          constituencyNumber,
        )
      }

      return {
        ...feature,
        properties: {
          ...properties,
          dominantPartySymbolID,
        },
      }
    }),
  }
}
