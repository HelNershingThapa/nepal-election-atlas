import { redirect } from '@tanstack/react-router'
import { LATEST_YEAR, isMapYear } from '@/domain/elections'
import { isElectoralSystem } from '@/domain/insights'

/**
 * Sends a map URL with an Election or electoral system the map cannot show
 * (e.g. 2074, which has no PR results) to the latest Election instead.
 */
export function ensureMapParams(params: { mode: string; year: string }) {
  if (isMapYear(params.year) && isElectoralSystem(params.mode)) return
  const mode = isElectoralSystem(params.mode) ? params.mode : 'fptp'
  throw redirect({ href: `/${mode}/${LATEST_YEAR}/constituency` })
}
