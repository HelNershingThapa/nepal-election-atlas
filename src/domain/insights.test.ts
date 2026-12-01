import { describe, expect, it } from 'vitest'
import {
  getCompetitivenessRank,
  getConstituencyParty,
  getMapLegend,
  getNationalSnapshot,
} from '@/domain/insights'

describe('getNationalSnapshot', () => {
  it('matches the declared 2079 results', () => {
    const snapshot = getNationalSnapshot(2079)

    expect(snapshot.fptp.constituencies).toBe(165)
    expect(snapshot.fptp.leadingParty.key).toBe('congress')
    expect(snapshot.fptp.leadingPartySeats).toBe(57)
    expect(snapshot.pr.largestVoteShareParty.key).toBe('uml')
    expect(snapshot.pr.partiesOverThreshold).toBe(7)
  })

  it('matches the declared 2082 results', () => {
    const snapshot = getNationalSnapshot(2082)

    expect(snapshot.fptp.leadingParty.key).toBe('rsp')
    expect(snapshot.fptp.leadingPartySeats).toBe(125)
    expect(snapshot.pr.largestVoteShareParty.key).toBe('rsp')
    expect(snapshot.pr.partiesOverThreshold).toBe(6)
  })
})

describe('getCompetitivenessRank', () => {
  it('ranks the narrowest 2079 Margin (Panchthar-1) first', () => {
    expect(getCompetitivenessRank(2079, '2-1')).toEqual({ rank: 1, total: 165 })
    expect(getCompetitivenessRank(2079, '78-1')).toEqual({
      rank: 165,
      total: 165,
    })
  })

  it('ranks 2082 on its own results (Okhaldhunga-1 narrowest)', () => {
    expect(getCompetitivenessRank(2082, '13-1')).toEqual({
      rank: 1,
      total: 165,
    })
    expect(getCompetitivenessRank(2082, '42-2').rank).toBe(2)
    expect(getCompetitivenessRank(2082, '37-1').rank).toBe(165)
  })
})

describe('getConstituencyParty', () => {
  it("is the Winner's Party in FPTP and the Dominant party in PR", () => {
    // Jhapa-3, 2079: RPP won the seat while Congress topped the PR vote.
    expect(getConstituencyParty(2079, 'fptp', '4-3')?.key).toBe('rpp')
    expect(getConstituencyParty(2079, 'pr', '4-3')?.key).toBe('congress')
    expect(getConstituencyParty(2082, 'fptp', '1-1')?.key).toBe('uml')
  })
})

describe('getMapLegend', () => {
  it('lists the Parties colouring the map, most Constituencies first', () => {
    const legend = getMapLegend(2082, 'fptp')

    expect(legend[0]).toMatchObject({
      party: { key: 'rsp' },
      constituencies: 125,
    })
    expect(legend.map((l) => l.party.key)).toContain('independent')
    expect(legend.reduce((sum, l) => sum + l.constituencies, 0)).toBe(165)
  })
  it('gives every Party on the map its own colour', () => {
    for (const year of [2079, 2082])
      for (const system of ['fptp', 'pr'] as const)
        for (const { party } of getMapLegend(year, system))
          expect(party.color, `${year} ${system} ${party.name}`).not.toBe(
            '#000000',
          )
  })
})
