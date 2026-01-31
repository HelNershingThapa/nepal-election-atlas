import type { ResultCandidate } from '@/types/elections'
import winningMargins2079 from '@/data/margin-percentage-2079.json'

export interface ElectionInsights {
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
    partyId: string
  }
  margin: number
  marginPercentage: number
  totalCandidates: number
  totalVotes: number
  turnout?: number
  districtName?: string
}

export function getConstituencyInsights(
  candidates: Array<ResultCandidate>,
): ElectionInsights | null {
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

export function getDistrictInsights(
  candidates: Array<ResultCandidate>,
): ElectionInsights | null {
  const districtResults = candidates

  if (districtResults.length === 0) return null

  // Group by constituency and find winners
  const constituencyWinners: Array<ResultCandidate> = []
  const constituencyMap = new Map()

  districtResults.forEach((result) => {
    const key = `${result.districtCode}-${result.constituencyNumber}`
    if (!constituencyMap.has(key)) {
      constituencyMap.set(key, [])
    }
    constituencyMap.get(key).push(result)
  })

  constituencyMap.forEach((constituencyResults) => {
    const sorted = constituencyResults.sort(
      (a: ResultCandidate, b: ResultCandidate) => b.votes - a.votes,
    )
    constituencyWinners.push(sorted[0])
  })

  if (constituencyWinners.length === 0) return null

  // Calculate party performance in the district
  const partyVotes = new Map()
  constituencyWinners.forEach((winner) => {
    const party = winner.partyName
    const currentVotes = partyVotes.get(party) || 0
    partyVotes.set(party, currentVotes + winner.votes)
  })

  const sortedParties = Array.from(partyVotes.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([party, votes]) => ({ party, votes: votes as number }))

  const totalVotes = districtResults.reduce(
    (sum, result) => sum + result.votes,
    0,
  )

  const winnerParty = sortedParties[0]
  const runnerUpParty = sortedParties[1]

  const margin = winnerParty.votes - runnerUpParty.votes
  const marginPercentage = totalVotes > 0 ? (margin / totalVotes) * 100 : 0

  // Find a representative winner from the winning party
  const representativeWinner = constituencyWinners.find(
    (winner) => winner.partyName === winnerParty.party,
  )

  const representativeRunnerUp = constituencyWinners.find(
    (winner) => winner.partyName === runnerUpParty.party,
  )

  return {
    winner: {
      name: `${winnerParty.party} (Won ${sortedParties.filter((p) => p.party === winnerParty.party).length} seats)`,
      party: winnerParty.party,
      votes: winnerParty.votes,
      partyId: representativeWinner?.partyId || 0,
    },
    runnerUp: {
      name: `${runnerUpParty.party} (${sortedParties.filter((p) => p.party === runnerUpParty.party).length} seats)`,
      party: runnerUpParty.party,
      votes: runnerUpParty.votes,
      partyId: representativeRunnerUp?.partyId || 0,
    },
    margin,
    marginPercentage,
    totalCandidates: districtResults.length,
    totalVotes,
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
