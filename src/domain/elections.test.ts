import { describe, expect, it } from 'vitest'
import { findCandidacy, getElection } from '@/domain/elections'

describe('getElection', () => {
  it('has a single Winner in every 2082 Constituency', () => {
    const election = getElection(2082)

    expect(election.byConstituency.size).toBe(165)
    for (const candidacies of election.byConstituency.values()) {
      expect(candidacies.filter((c) => c.isElected)).toHaveLength(1)
    }
  })

  it('knows who won Taplejung-1 in 2082, for which Party, with English name', () => {
    const winner = getElection(2082)
      .byConstituency.get('1-1')!
      .find((c) => c.isElected)!

    expect(winner.name).toBe('क्षितिज थेबे')
    expect(winner.nameEn).toBe('Kshitij Thebe')
    expect(winner.votes).toBe(13962)
    expect(winner.party.key).toBe('uml')
  })

  it('has PR votes per Constituency for 2082 but none for 2074', () => {
    const pr82 = getElection(2082).pr!
    const taplejungTop = [...pr82.byConstituency.get('1-1')!].sort(
      (a, b) => b.votes - a.votes,
    )[0]

    expect(taplejungTop.party.key).toBe('uml')
    expect(taplejungTop.votes).toBe(11345)
    expect(getElection(2074).pr).toBeUndefined()
  })

  it('counts the 2079 FPTP seats per Party as declared', () => {
    const seats = new Map<string, number>()
    for (const c of getElection(2079).candidates.filter((x) => x.isElected))
      seats.set(c.party.key, (seats.get(c.party.key) ?? 0) + 1)

    expect(seats.get('congress')).toBe(57)
    expect(seats.get('uml')).toBe(44)
    expect(seats.get('maoistCentreJoint')).toBe(18)
    expect(seats.get('independent')).toBe(5)
  })
})

describe('findCandidacy', () => {
  it('finds the same Candidate in another Election by name and father', () => {
    const winner79 = getElection(2079)
      .byConstituency.get('4-2')!
      .find((c) => c.isElected)!
    const candidacy82 = findCandidacy(2082, winner79)

    expect(winner79.name).toBe('देव राज घिमिरे')
    expect(candidacy82?.constituencyId).toBe('4-2')
    expect(candidacy82?.isElected).toBe(false)
    expect(candidacy82?.votes).toBe(11368)
  })

  it('finds nobody when the father is unknown', () => {
    expect(
      findCandidacy(2082, { name: 'देव राज घिमिरे', fatherName: '' }),
    ).toBe(undefined)
  })
})
