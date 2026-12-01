// Party identity across Elections. See GLOSSARY.md (Party, Party symbol code)
// and docs/adr/0001-party-identity-across-elections.md.
//
// A Party continues from one Election to the next only when it stands under
// the same registered name and the same Party symbol. The Election
// Commission reissues symbol codes every Election, so links are kept by hand
// here, keyed by (year, symbol code). Anything not listed is its own Party
// for that Election only.

export type Party = {
  key: string
  name: string
  color: string
}

type KnownParty = {
  name: string
  color: string
  symbolCodes: Partial<Record<number, number>>
}

const KNOWN_PARTIES: Record<string, KnownParty> = {
  // Continuing parties: same name and Party symbol in every listed Election.
  congress: {
    name: 'नेपाली काँग्रेस',
    color: '#17880f',
    symbolCodes: { 2079: 1, 2082: 2583 },
  },
  uml: {
    name: 'नेपाल कम्युनिष्ट पार्टी (एमाले)',
    color: '#fa1b0e',
    symbolCodes: { 2079: 2, 2082: 2598 },
  },
  rsp: {
    // Absorbed Bibeksheel Sajha (Nov 2025) keeping its name and the bell.
    name: 'राष्ट्रिय स्वतन्त्र पार्टी',
    color: 'rgb(0, 148, 218)',
    symbolCodes: { 2079: 2445, 2082: 2528 },
  },
  rpp: {
    name: 'राष्ट्रिय प्रजातन्त्र पार्टी',
    color: '#facd28',
    symbolCodes: { 2079: 2279, 2082: 2604 },
  },
  jsp: {
    // Absorbed Loktantrik Samajwadi Party (2025) keeping name and umbrella.
    name: 'जनता समाजवादी पार्टी, नेपाल',
    color: '#F77FBE',
    symbolCodes: { 2079: 2278, 2082: 2542 },
  },
  janamat: {
    name: 'जनमत पार्टी',
    color: '#4338ca',
    symbolCodes: { 2079: 2289, 2082: 2585 },
  },
  majdoorKisan: {
    name: 'नेपाल मजदुर किसान पार्टी',
    color: '#9f1239',
    symbolCodes: { 2079: 12, 2082: 2578 },
  },
  janamorcha: {
    name: 'राष्ट्रिय जनमोर्चा',
    color: '#be185d',
    symbolCodes: { 2079: 10, 2082: 2522 },
  },
  mongol: {
    name: 'मंगोल नेशनल अर्गनाइजेशन',
    color: '#57534e',
    symbolCodes: { 2079: 35, 2082: 2511 },
  },

  // Parties that ended after 2079 (merged under a new name or symbol).
  maoistCentreJoint: {
    // Joint symbol: Maoist Centre and Nepal Samajwadi Party stood together.
    name: 'नेपाल कम्युनिष्ट पार्टी (माओवादी केन्द्र)/नेपाल समाजवादी पार्टी (एकल चिन्ह)',
    color: '#a50e15',
    symbolCodes: { 2079: 3 },
  },
  unifiedSocialist: {
    name: 'नेपाल कम्युनिष्ट पार्टी (एकिकृत समाजबादी)',
    color: '#ea580c',
    symbolCodes: { 2079: 1020 },
  },
  loktantrikSamajwadi: {
    name: 'लोकतान्त्रिक समाजवादी पार्टी, नेपाल',
    color: '#65a30d',
    symbolCodes: { 2079: 92 },
  },
  nagarikUnmukti: {
    name: 'नागरिक उन्मुक्ति पार्टी',
    color: '#a16207',
    symbolCodes: { 2079: 2306 },
  },

  // Parties new in 2082.
  nepaliCommunist: {
    // Merger of Maoist Centre, Unified Socialist and others (Nov 2025).
    name: 'नेपाली कम्युनिष्ट पार्टी',
    color: '#7f1d1d',
    symbolCodes: { 2082: 2557 },
  },
  shramSanskriti: {
    name: 'श्रम संस्कृति पार्टी',
    color: '#0d9488',
    symbolCodes: { 2082: 2501 },
  },
  ujyaloNepal: {
    name: 'उज्यालो नेपाल पार्टी',
    color: '#ca8a04',
    symbolCodes: { 2082: 2566 },
  },
  rastriyaParivartan: {
    name: 'राष्ट्रिय परिवर्तन पार्टी',
    color: '#9333ea',
    symbolCodes: { 2082: 2568 },
  },
}

const UNKNOWN_COLOR = '#000000'

// Independents are not a Party, but are grouped together for seat counts and
// map colour. Each one gets its own symbol code, so they are found by name.
const INDEPENDENT_NAME = 'स्वतन्त्र'
export const INDEPENDENT: Party = {
  key: 'independent',
  name: INDEPENDENT_NAME,
  color: '#6b7280',
}

const keyBySymbol = new Map<string, string>()
for (const [key, party] of Object.entries(KNOWN_PARTIES)) {
  for (const [year, code] of Object.entries(party.symbolCodes)) {
    keyBySymbol.set(`${year}:${code}`, key)
  }
}

export function getParty({
  year,
  symbolCode,
  name,
}: {
  year: number
  /** Absent for 2074, whose results carry no symbol codes. */
  symbolCode: number | undefined
  name: string
}): Party {
  if (name.trim() === INDEPENDENT_NAME) return INDEPENDENT

  const key = keyBySymbol.get(`${year}:${symbolCode}`)
  if (key) {
    const { name: canonicalName, color } = KNOWN_PARTIES[key]
    return { key, name: canonicalName, color }
  }
  return {
    key: `${year}:${symbolCode ?? name.trim()}`,
    name: name.trim(),
    color: UNKNOWN_COLOR,
  }
}
