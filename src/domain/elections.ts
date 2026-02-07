import type { ResultCandidate, UpcomingCandidate } from '@/types/elections'
import raw2079 from '@/data/raw/results-2079.json'
import raw2082 from '@/data/raw/candidates-2082.json'
import rawPr2079 from '@/data/raw/pr-2079.json'
import raw2074 from '@/data/raw/result_2074.json'
import {
  normalizeCandidates,
  normalizeParties,
} from '@/utils/elections/normalize'
import { groupByConstituency, groupByDistrict } from '@/utils/elections/groupBy'
import { computeMarginPercentiles } from '@/utils/elections/insights'

const candidates79 = normalizeCandidates(raw2079, 2079) as ResultCandidate[]

const byConstituency79 = groupByConstituency(candidates79)

export const ELECTION_2079 = {
  year: 2079,
  candidates: candidates79,
  byConstituency: byConstituency79,
  byDistrict: groupByDistrict(candidates79),
  marginPercentiles: computeMarginPercentiles(byConstituency79),
}

const candidates2082 = normalizeCandidates(raw2082, 2082) as UpcomingCandidate[]

export const ELECTION_2082 = {
  year: 2082,
  candidates: candidates2082,
  byDistrict: groupByDistrict(candidates2082),
  byConstituency: groupByConstituency(candidates2082),
}

const candidates74 = normalizeCandidates(raw2074, 2074) as ResultCandidate[]

export const ELECTION_2074 = {
  year: 2074,
  candidates: candidates74,
  byConstituency: groupByConstituency(candidates74),
}

const parties79 = normalizeParties(rawPr2079, 2079)

export const PARTIES_2079 = {
  year: 2079,
  parties: parties79,
  byConstituency: groupByConstituency(parties79),
  byDistrict: groupByDistrict(parties79),
}
