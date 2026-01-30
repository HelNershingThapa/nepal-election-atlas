import type { RawCandidate } from '@/types/results'
import previousResults from '@/data/previous-results.json'

// Function to calculate dominant party SymbolID for each constituency
export function calculateDominantPartySymbolID(
  districtCode: number,
  constituencyNumber: number,
): number | null {
  // Filter candidates for this specific constituency
  const constituencyCandidates = (
    previousResults as Array<RawCandidate>
  ).filter(
    (candidate) =>
      candidate.DistrictCd === districtCode &&
      candidate.SCConstID === constituencyNumber.toString(),
  )

  if (constituencyCandidates.length === 0) {
    return null
  }

  // Find the candidate with the most votes (winner)
  const winner = constituencyCandidates.reduce((prev, current) =>
    prev.TotalVoteReceived > current.TotalVoteReceived ? prev : current,
  )

  return winner.SymbolID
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
