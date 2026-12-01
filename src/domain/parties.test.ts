import { describe, expect, it } from 'vitest'
import { getParty } from '@/domain/parties'

describe('getParty', () => {
  it('links a party that keeps its name and symbol across elections', () => {
    const congress79 = getParty({
      year: 2079,
      symbolCode: 1,
      name: 'नेपाली काँग्रेस',
    })
    const congress82 = getParty({
      year: 2082,
      symbolCode: 2583,
      name: 'नेपाली काँग्रेस',
    })

    expect(congress82.key).toBe(congress79.key)
    expect(congress82.color).toBe(congress79.color)
  })

  it('treats a party formed by a merger under a new name as a new party', () => {
    const maoistCentre79 = getParty({
      year: 2079,
      symbolCode: 3,
      name: 'नेपाल कम्युनिष्ट पार्टी (माओवादी केन्द्र)(एकल चुनाव चिन्ह)',
    })
    const nepaliCommunist82 = getParty({
      year: 2082,
      symbolCode: 2557,
      name: 'नेपाली कम्युनिष्ट पार्टी',
    })

    expect(nepaliCommunist82.key).not.toBe(maoistCentre79.key)
    expect(nepaliCommunist82.name).toBe('नेपाली कम्युनिष्ट पार्टी')
    expect(nepaliCommunist82.color).not.toBe(maoistCentre79.color)
  })

  it('groups independents together whatever their symbol code', () => {
    const a = getParty({ year: 2079, symbolCode: 2347, name: 'स्वतन्त्र' })
    const b = getParty({ year: 2079, symbolCode: 54, name: 'स्वतन्त्र ' })
    const c = getParty({ year: 2082, symbolCode: 2646, name: 'स्वतन्त्र' })

    expect(a.key).toBe('independent')
    expect(b.key).toBe('independent')
    expect(c.key).toBe('independent')
    expect(a.color).not.toBe('#000000')
  })

  it('keeps an unlisted party as its own party for that election only', () => {
    const party = getParty({
      year: 2082,
      symbolCode: 2531,
      name: 'एकल चिन्ह चकिया (जाँतो) (राष्ट्रिय मुक्ति पार्टी नेपाल/जनता समाजवादी पार्टी/नागरिक उन्मुक्ति पार्टी, नेपाल)',
    })

    expect(party.key).toBe('2082:2531')
    expect(party.name).toContain('चकिया')
  })
  it('keeps 2074 parties apart even though 2074 has no symbol codes', () => {
    const congress = getParty({
      year: 2074,
      symbolCode: undefined,
      name: 'नेपाली काँग्रेस',
    })
    const uml = getParty({
      year: 2074,
      symbolCode: undefined,
      name: 'नेपाल कम्युनिष्ट पार्टी (एमाले)',
    })

    expect(congress.key).not.toBe(uml.key)
  })

  it('names the 2079 Joint symbol after both parties standing under it', () => {
    const joint = getParty({
      year: 2079,
      symbolCode: 3,
      name: 'नेपाल कम्युनिष्ट पार्टी (माओवादी केन्द्र)(एकल चुनाव चिन्ह)',
    })

    expect(joint.name).toContain('नेपाल समाजवादी पार्टी')
  })
})
