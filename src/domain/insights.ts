import type { Party } from '@/domain/parties'
import { getElection, getElectionPR } from '@/domain/elections'

/** Share of national PR votes a Party needs to win PR seats. */
const PR_THRESHOLD = 0.03

export type NationalSnapshot = {
  fptp: {
    constituencies: number
    leadingParty: Party
    leadingPartySeats: number
  }
  pr: {
    largestVoteShareParty: Party
    partiesOverThreshold: number
  }
}

function tally<T>(
  items: T[],
  partyOf: (item: T) => Party,
  weight: (item: T) => number,
) {
  const totals = new Map<string, { party: Party; total: number }>()
  for (const item of items) {
    const party = partyOf(item)
    const entry = totals.get(party.key) ?? { party, total: 0 }
    entry.total += weight(item)
    totals.set(party.key, entry)
  }
  return [...totals.values()].sort((a, b) => b.total - a.total)
}

/** FPTP seats won per Party (Independents grouped), most seats first. */
export function getSeatsByParty(year: number) {
  const winners = getElection(year).candidates.filter((c) => c.isElected)
  return tally(
    winners,
    (c) => c.party,
    () => 1,
  ).map(({ party, total }) => ({
    party,
    seats: total,
  }))
}

/** National PR votes per Party, largest first. */
export function getPRVotesByParty(year: number) {
  return tally(
    getElectionPR(year).parties,
    (p) => p.party,
    (p) => p.votes,
  ).map(({ party, total }) => ({ party, votes: total }))
}

export function getNationalSnapshot(year: number): NationalSnapshot {
  const election = getElection(year)
  const [leading] = getSeatsByParty(year)
  const prVotes = getPRVotesByParty(year)
  const totalPrVotes = prVotes.reduce((sum, p) => sum + p.votes, 0)

  return {
    fptp: {
      constituencies: election.byConstituency.size,
      leadingParty: leading.party,
      leadingPartySeats: leading.seats,
    },
    pr: {
      largestVoteShareParty: prVotes[0].party,
      partiesOverThreshold: prVotes.filter(
        (p) => p.votes / totalPrVotes >= PR_THRESHOLD,
      ).length,
    },
  }
}

/**
 * A Constituency's Margin as a share of all votes cast there, in percent.
 * Undefined when fewer than two Candidacies stood.
 */
export function getMarginPercent(year: number, constituencyId: string) {
  const votes = (getElection(year).byConstituency.get(constituencyId) ?? [])
    .map((c) => c.votes)
    .sort((a, b) => b - a)
  if (votes.length < 2) return undefined
  const total = votes.reduce((sum, v) => sum + v, 0)
  return total > 0 ? ((votes[0] - votes[1]) / total) * 100 : undefined
}

const rankCache = new Map<number, Map<string, number>>()

/** Rank 1 is the Constituency with the narrowest Margin in that Election. */
export function getCompetitivenessRank(year: number, constituencyId: string) {
  let ranks = rankCache.get(year)
  if (!ranks) {
    const ids = [...getElection(year).byConstituency.keys()]
    const margins = new Map(ids.map((id) => [id, getMarginPercent(year, id)]))
    const sorted = ids
      .filter((id) => margins.get(id) !== undefined)
      .sort((a, b) => margins.get(a)! - margins.get(b)!)
    ranks = new Map(sorted.map((id, i) => [id, i + 1]))
    rankCache.set(year, ranks)
  }
  return { rank: ranks.get(constituencyId), total: ranks.size }
}

export type ElectoralSystem = 'fptp' | 'pr'

export function isElectoralSystem(value: unknown): value is ElectoralSystem {
  return value === 'fptp' || value === 'pr'
}

/** The FPTP Winner's Party, or in PR the Dominant party, of a Constituency. */
export function getConstituencyParty(
  year: number,
  system: ElectoralSystem,
  constituencyId: string,
): Party | undefined {
  if (system === 'fptp') {
    return getElection(year)
      .byConstituency.get(constituencyId)
      ?.find((c) => c.isElected)?.party
  }
  const parties = getElectionPR(year).byConstituency.get(constituencyId) ?? []
  return parties.reduce<(typeof parties)[number] | undefined>(
    (top, p) => (!top || p.votes > top.votes ? p : top),
    undefined,
  )?.party
}

/** The Parties colouring the map for an Election, most Constituencies first. */
export function getMapLegend(year: number, system: ElectoralSystem) {
  const ids = [...getElection(year).byConstituency.keys()]
  const parties = ids
    .map((id) => getConstituencyParty(year, system, id))
    .filter((p): p is Party => Boolean(p))
  return tally(
    parties,
    (p) => p,
    () => 1,
  ).map(({ party, total }) => ({
    party,
    constituencies: total,
  }))
}
