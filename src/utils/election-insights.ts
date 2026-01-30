import type { Candidate } from '@/types/elections'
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
  candidates: Candidate[],
): ElectionInsights | null {
  const sortedResults = candidates.sort((a, b) => b.votes - a.votes)
  const winner = sortedResults[0]
  const runnerUp = sortedResults[1]
  const totalVotes = sortedResults.reduce(
    (sum, result) => sum + result.votes,
    0,
  )

  const margin = runnerUp ? winner.votes - runnerUp.votes : 0
  const marginPercentage = totalVotes > 0 ? (margin / totalVotes) * 100 : 0

  return {
    winner: {
      name: winner.name,
      party: winner.partyName,
      votes: winner.votes,
      partyId: winner.partyId || 0,
    },
    runnerUp: runnerUp
      ? {
          name: runnerUp.name,
          party: runnerUp.partyName,
          votes: runnerUp.votes,
          partyId: runnerUp.partyId || 0,
        }
      : { name: 'N/A', party: 'N/A', votes: 0, partyId: 0 },
    margin,
    marginPercentage,
    totalCandidates: candidates.length,
    totalVotes,
    districtName: winner.districtName,
  }
}

export function getDistrictInsights(
  districtCode: number,
): ElectionInsights | null {
  const districtResults = previousResults.filter(
    (result) => result.DistrictCd === districtCode,
  )

  if (districtResults.length === 0) return null

  // Group by constituency and find winners
  const constituencyWinners: Array<any> = []
  const constituencyMap = new Map()

  districtResults.forEach((result) => {
    const key = `${result.DistrictCd}-${result.SCConstID}`
    if (!constituencyMap.has(key)) {
      constituencyMap.set(key, [])
    }
    constituencyMap.get(key).push(result)
  })

  constituencyMap.forEach((constituencyResults) => {
    const sorted = constituencyResults.sort(
      (a: any, b: any) => b.TotalVoteReceived - a.TotalVoteReceived,
    )
    constituencyWinners.push(sorted[0])
  })

  if (constituencyWinners.length === 0) return null

  // Calculate party performance in the district
  const partyVotes = new Map()
  constituencyWinners.forEach((winner) => {
    const party = winner.PoliticalPartyName
    const currentVotes = partyVotes.get(party) || 0
    partyVotes.set(party, currentVotes + winner.TotalVoteReceived)
  })

  const sortedParties = Array.from(partyVotes.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([party, votes]) => ({ party, votes: votes as number }))

  const totalVotes = districtResults.reduce(
    (sum, result) => sum + result.TotalVoteReceived,
    0,
  )

  const winnerParty = sortedParties[0]
  const runnerUpParty = sortedParties[1]

  const margin = runnerUpParty ? winnerParty.votes - runnerUpParty.votes : 0
  const marginPercentage = totalVotes > 0 ? (margin / totalVotes) * 100 : 0

  // Find a representative winner from the winning party
  const representativeWinner = constituencyWinners.find(
    (winner) => winner.PoliticalPartyName === winnerParty.party,
  )

  const representativeRunnerUp = constituencyWinners.find(
    (winner) => winner.PoliticalPartyName === runnerUpParty?.party,
  )

  return {
    winner: {
      name: `${winnerParty.party} (Won ${sortedParties.filter((p) => p.party === winnerParty.party).length} seats)`,
      party: winnerParty.party,
      votes: winnerParty.votes,
      partyId: representativeWinner?.partyId || 0,
    },
    runnerUp: runnerUpParty
      ? {
          name: `${runnerUpParty.party} (${sortedParties.filter((p) => p.party === runnerUpParty.party).length} seats)`,
          party: runnerUpParty.party,
          votes: runnerUpParty.votes,
          partyId: representativeRunnerUp?.partyId || 0,
        }
      : { name: 'N/A', party: 'N/A', votes: 0, partyId: 0 },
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
