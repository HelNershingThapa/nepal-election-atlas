import raw2074 from '@/data/raw/result_2074.json'
import raw2079 from '@/data/raw/results-2079.json'
import raw2082 from '@/data/raw/results-2082.json'
import rawPr2079 from '@/data/raw/pr-2079.json'
import rawPr2082 from '@/data/raw/pr-2082.json'
import {
  normalizeCandidates,
  normalizeParties,
} from '@/utils/elections/normalize'
import { groupByConstituency, groupByDistrict } from '@/utils/elections/groupBy'
import type { ElectionParty, ResultCandidate } from '@/types/elections'

/** Elections the map can show: both FPTP and PR results are available. */
export const MAP_YEARS = [2082, 2079] as const
export type MapYear = (typeof MAP_YEARS)[number]
export const LATEST_YEAR: MapYear = 2082

/** Every Election in the atlas, including those only shown as history. */
export const ELECTION_YEARS = [2074, 2079, 2082] as const
export type ElectionYear = (typeof ELECTION_YEARS)[number]

export type ElectionPR = {
  parties: ElectionParty[]
  byConstituency: Map<string, ElectionParty[]>
  byDistrict: Map<number, ElectionParty[]>
}

export type Election = {
  year: ElectionYear
  candidates: ResultCandidate[]
  byConstituency: Map<string, ResultCandidate[]>
  byDistrict: Map<number, ResultCandidate[]>
  /** Absent for Elections whose PR results are not in the atlas (2074). */
  pr?: ElectionPR
}

function buildElection(
  year: ElectionYear,
  rawCandidates: unknown,
  rawPr?: unknown,
): Election {
  const candidates = normalizeCandidates(rawCandidates as never, year)
  const parties = rawPr ? normalizeParties(rawPr as never, year) : undefined
  return {
    year,
    candidates,
    byConstituency: groupByConstituency(candidates),
    byDistrict: groupByDistrict(candidates),
    pr: parties && {
      parties,
      byConstituency: groupByConstituency(parties),
      byDistrict: groupByDistrict(parties),
    },
  }
}

const ELECTIONS: Record<ElectionYear, Election> = {
  2074: buildElection(2074, raw2074),
  2079: buildElection(2079, raw2079, rawPr2079),
  2082: buildElection(2082, raw2082, rawPr2082),
}

export function isMapYear(year: unknown): year is MapYear {
  return MAP_YEARS.includes(Number(year) as MapYear)
}

export function getElection(year: ElectionYear | number | string): Election {
  const election = ELECTIONS[Number(year) as ElectionYear] as
    | Election
    | undefined
  if (!election) throw new Error(`No Election for year ${year}`)
  return election
}

/** The PR results of a map Election, which always has them. */
export function getElectionPR(year: MapYear | number | string): ElectionPR {
  const pr = getElection(year).pr
  if (!pr) throw new Error(`No PR results for year ${year}`)
  return pr
}

const candidacyKey = (c: { name: string; fatherName?: string | null }) =>
  `${c.name.trim()}|${(c.fatherName ?? '').trim()}`

const candidacyIndex = new Map<ElectionYear, Map<string, ResultCandidate>>()

/**
 * The same Candidate's Candidacy in another Election, if they stood. The
 * Election Commission's IDs change every Election, so a Candidate is
 * identified by name and father's name.
 */
export function findCandidacy(
  year: ElectionYear,
  candidate: { name: string; fatherName?: string | null },
): ResultCandidate | undefined {
  if (!candidate.fatherName?.trim()) return undefined
  let index = candidacyIndex.get(year)
  if (!index) {
    index = new Map(
      getElection(year)
        .candidates.filter((c) => c.fatherName.trim())
        .map((c) => [candidacyKey(c), c]),
    )
    candidacyIndex.set(year, index)
  }
  return index.get(candidacyKey(candidate))
}
