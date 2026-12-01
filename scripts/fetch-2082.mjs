// Fetches the 2082 House of Representatives results (FPTP + PR) from
// result.election.gov.np, one constituency at a time, and joins them into
// flat raw files shaped like the other years':
//   src/data/raw/results-2082.json  (FPTP, one row per candidacy)
//   src/data/raw/pr-2082.json       (PR, one row per party per constituency)
//
// The results site has no English names, so they are carried over by
// CandidateID from the previous results-2082.json (originally seeded from the
// pre-election candidate list).
//
// Usage: node scripts/fetch-2082.mjs

import { mkdir, readFile, writeFile } from 'node:fs/promises'

const BASE = 'https://result.election.gov.np'
const ROOT = new URL('..', import.meta.url)
const CONCURRENCY = 1
const DELAY_MS = 400
// Each response is cached so a rerun only fetches what is still missing.
const CACHE = new URL('node_modules/.cache/election-2082/', ROOT)
await mkdir(CACHE, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const constituencies = JSON.parse(
  await readFile(new URL('src/data/constituencies.json', ROOT), 'utf8'),
)

// The site's handler wants the session cookie and the CsrfToken cookie echoed
// back as a header, exactly like its own pages do.
async function openSession() {
  const res = await fetch(`${BASE}/MapElectionResult2082.aspx`)
  const cookies = res.headers.getSetCookie().map((c) => c.split(';')[0])
  const csrf = cookies.find((c) => c.startsWith('CsrfToken='))?.split('=')[1]
  if (!csrf) throw new Error('No CsrfToken cookie from results site')
  return { cookie: cookies.join('; '), csrf }
}

async function getJson(session, file, attempt = 1) {
  const cached = new URL(file.replaceAll('/', '__'), CACHE)
  try {
    return JSON.parse(await readFile(cached, 'utf8'))
  } catch {}
  await sleep(DELAY_MS)
  const res = await fetch(`${BASE}/Handlers/SecureJson.ashx?file=${file}`, {
    headers: {
      cookie: session.cookie,
      'X-CSRF-Token': session.csrf,
      referer: `${BASE}/MapElectionResult2082.aspx`,
    },
  })
  if (res.status === 429 && attempt <= 6) {
    const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * attempt
    await sleep(wait)
    return getJson(session, file, attempt + 1)
  }
  if (!res.ok) {
    if (attempt < 3) return getJson(session, file, attempt + 1)
    throw new Error(`${res.status} ${res.statusText} for ${file}`)
  }
  const text = (await res.text()).replace(/^\uFEFF/, '')
  const data = JSON.parse(text)
  await writeFile(cached, text)
  return data
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await fn(items[i], i)
      }
    }),
  )
  return out
}

const EN_FIELDS = [
  'CandidateName_EN',
  'PoliticalPartyName_EN',
  'DistrictName_EN',
]
const RESULTS = new URL('src/data/raw/results-2082.json', ROOT)
const previous = await readFile(RESULTS, 'utf8')
  .then((t) => JSON.parse(t))
  .catch(() => [])
const englishNames = new Map(
  previous.map((row) => [
    row.CandidateID,
    Object.fromEntries(EN_FIELDS.map((f) => [f, row[f] ?? null])),
  ]),
)

const session = await openSession()
const fptp = []
const pr = []
const failures = []

await mapLimit(constituencies, CONCURRENCY, async (c) => {
  const dc = c.DistrictID
  const no = Number(c.ConstituencyNo)
  const tag = `${dc}-${no}`
  try {
    const candidates = await getJson(
      session,
      `JSONFiles/Election2082/HOR/FPTP/HOR-${tag}.json`,
    )
    const parties = await getJson(
      session,
      `JSONFiles/Election2082/HOR/PR/HOR/HOR-${tag}.json`,
    )
    for (const row of candidates)
      fptp.push({
        ...row,
        ...englishNames.get(row.CandidateID),
        DistrictCd: dc,
        SCConstID: no,
        STATE_ID: c.STATE_C,
      })
    for (const row of parties)
      pr.push({ ...row, DistrictCd: dc, CenterConstID: no, StateID: c.STATE_C })
    process.stdout.write('.')
  } catch (err) {
    failures.push(`${tag}: ${err.message}`)
    process.stdout.write('x')
  }
})

const byConst = (a, b) =>
  a.DistrictCd - b.DistrictCd ||
  (a.SCConstID ?? a.CenterConstID) - (b.SCConstID ?? b.CenterConstID)
fptp.sort(byConst)
pr.sort(byConst)

const missingEnglish = fptp.filter((r) => !r.CandidateName_EN).length
await writeFile(RESULTS, JSON.stringify(fptp, null, 2))
await writeFile(
  new URL('src/data/raw/pr-2082.json', ROOT),
  JSON.stringify(pr, null, 2),
)

console.log(
  `\nFPTP rows: ${fptp.length}, PR rows: ${pr.length}, constituencies: ${constituencies.length}, without English name: ${missingEnglish}`,
)
if (failures.length) {
  console.error(`Failed (${failures.length}):\n${failures.join('\n')}`)
  process.exitCode = 1
}
