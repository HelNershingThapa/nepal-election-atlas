import type candidates2082 from '@/data/candidates-2082.json'
import type candidates2079 from '@/data/previous-results.json'

export type Candidate = Candidate2082 | Candidate2079

export type Candidate2082 = (typeof candidates2082)[number]
export type Candidate2079 = (typeof candidates2079)[number]
