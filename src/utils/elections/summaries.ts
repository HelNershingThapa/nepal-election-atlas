import type { ConstituencySummary, ResultCandidate } from '@/types/elections'

export function computeSummaries(
  grouped: Map<string, ResultCandidate[]>,
): ConstituencySummary[] {
  const summaries: ConstituencySummary[] = []

  for (const [id, list] of grouped.entries()) {
    const sorted = [...list].sort((a, b) => b.votes - a.votes)

    const winner = sorted[0]
    const runnerUp = sorted[1] ?? ({ votes: 0, party: 'N/A' } as any)

    const totalVotes = sorted.reduce((s, c) => s + c.votes, 0)
    const marginVotes = winner.votes - runnerUp.votes
    const marginPct = (marginVotes / totalVotes) * 100

    summaries.push({
      constituencyId: id,
      winnerParty: winner.party,
      winnerVotes: winner.votes,
      runnerUpVotes: runnerUp.votes,
      marginVotes,
      marginPct,
      totalVotes,
    })
  }

  return summaries
}
