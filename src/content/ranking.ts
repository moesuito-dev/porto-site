// Apart from ./index so that only the lazy Ranking chunk carries the list of pull requests.
import rawRanking from 'virtual:ranking'

// Contributor ranking, computed by scripts/sync.mjs (scripts/ranking.mjs). Only public logins and avatar URLs.
export interface RankedPr {
  repo: string
  number: number
  size: number
  /** null: not graded yet, only the size counts. */
  difficulty: number | null
  evidence: number | null
  total: number
}
export interface RankingRow {
  rank: number
  login: string
  avatar: string
  points: number
  prs: number
  reviews: number
  reviewPoints: number
  firstMerge: string | null
  list: RankedPr[]
}
export interface Ranking {
  generatedAt: string
  repos: string[]
  rows: RankingRow[]
}
const stored = (rawRanking ?? null) as Ranking | null
// Data synced before the weighted ranking has no list of pull requests: show the people without it.
export const ranking: Ranking | null = stored && {
  ...stored,
  rows: stored.rows.map((r) => ({ ...r, list: r.list ?? [], reviewPoints: r.reviewPoints ?? 0 })),
}
