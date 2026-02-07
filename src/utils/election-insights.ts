import type { ResultCandidate } from '@/types/elections'
import winningMargins2079 from '@/data/margin-percentage-2079.json'
import { PARTIES_2079 } from '@/domain/elections'

export interface FPTPInsights {
  winner: {
    name: string
    party: string
    votes: number
    partyId: number
  }
  runnerUp: {
    name: string
    party: string
    votes: number
    partyId: number
  }
  margin: number
  marginPercentage: number
  totalCandidates: number
  totalVotes: number
  districtName?: string
}

export interface PartySeatInfo {
  partyId: number
  partyName: string
  seats: number
}

export interface DistrictInsights {
  parties: PartySeatInfo[]
  districtName: string
}

export function getConstituencyFPTPInsights(
  candidates: Array<ResultCandidate>,
): FPTPInsights | null {
  const sortedResults = candidates.sort((a, b) => b.votes - a.votes)
  const winner = sortedResults[0]
  const runnerUp = sortedResults[1]
  const totalVotes = sortedResults.reduce(
    (sum, result) => sum + result.votes,
    0,
  )

  const margin = winner.votes - runnerUp.votes
  const marginPercentage = totalVotes > 0 ? (margin / totalVotes) * 100 : 0

  return {
    winner: {
      name: winner.name,
      party: winner.partyName,
      votes: winner.votes,
      partyId: winner.partyId,
    },
    runnerUp: {
      name: runnerUp.name,
      party: runnerUp.partyName,
      votes: runnerUp.votes,
      partyId: runnerUp.partyId,
    },
    margin,
    marginPercentage,
    totalCandidates: candidates.length,
    totalVotes,
    districtName: winner.districtName,
  }
}

export function getDistrictFPTPHoverInsights(
  candidates: Array<ResultCandidate>,
): DistrictInsights | null {
  if (candidates.length === 0) return null

  const winners = candidates.filter((c) => c.isElected)
  if (winners.length === 0) return null

  const partySeatMap = new Map<
    number,
    { partyId: number; partyName: string; seats: number }
  >()

  winners.forEach((winner) => {
    const existing = partySeatMap.get(winner.partyId)
    if (existing) {
      existing.seats += 1
    } else {
      partySeatMap.set(winner.partyId, {
        partyId: winner.partyId,
        partyName: winner.partyName,
        seats: 1,
      })
    }
  })

  const sortedParties = Array.from(partySeatMap.values()).sort(
    (a, b) => b.seats - a.seats,
  )

  return {
    parties: sortedParties,
    districtName: winners[0]?.districtName || candidates[0]?.districtName || '',
  }
}

export function computeMarginPercentile(currentMarginPct: number): number {
  const allMargins = winningMargins2079.map((m) => m.margin)
  const validMargins = allMargins.filter(
    (m) => typeof m === 'number' && !isNaN(m),
  )
  const greaterCount = validMargins.filter((m) => m > currentMarginPct).length

  return Math.round((greaterCount / validMargins.length) * 100)
}

export const getConstituencyDominantParty = (constituencyId: string) => {
  const [districtId, constituencyNum] = constituencyId.split('-')
  const constituency = PARTIES_2079.byConstituency.get(constituencyId) || []
  if (!constituency || constituency.length === 0) return null

  const dominantParty = constituency.reduce((prev, current) =>
    current.votes > prev.votes ? current : prev,
  )

  return {
    partyId: dominantParty.partyId,
    partyName: dominantParty.partyName,
    districtId,
    constituencyNum: Number(constituencyNum),
  }
}
