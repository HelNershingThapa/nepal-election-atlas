import type { ResultCandidate } from '@/types/elections'

export function computeMargin(candidates: ResultCandidate[]): number {
  const votes = candidates.map((c) => c.votes).sort((a, b) => b - a)
  return votes[0] - votes[1] // winner votes - runner-up votes
}

export function computeMarginPercent(candidates: ResultCandidate[]): number {
  const totalVotes = candidates.reduce((acc, c) => acc + c.votes, 0)
  return computeMargin(candidates) / totalVotes
}

export function computeMarginPercentiles(
  byConstituency: Map<string, ResultCandidate[]>,
) {
  // 1. Compute margin % for all
  const entries = [...byConstituency.entries()].map(([id, cands]) => ({
    id,
    margin: computeMarginPercent(cands),
  }))

  // 2. Sort ascending
  const sorted = entries.map((e) => e.margin).sort((a, b) => a - b)

  // 3. Assign percentile
  const percentileMap = new Map<string, number>()
  for (const { id, margin } of entries) {
    const index = sorted.indexOf(margin)
    percentileMap.set(id, (index / sorted.length) * 100)
  }
  return percentileMap
}
