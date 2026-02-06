import { Route } from '../$slug'
import { HistoricalContext } from '@/components/historical-context'
import { Demographics } from '@/components/demography'
import { WinningMargin } from '@/components/victory-margin'
import { TopVotesChart } from '@/components/votes-count-chart'
import { Candidacies } from '@/components/candidacies'
import { PRContrast } from '@/components/pr-contrast'

export const FPTPConstituencyInsight = () => {
  const {
    candidates79,
    candidates82,
    constituencyPercentiles,
    genderDemography,
    ageDemography,
    parties79,
    constituencyKey,
  } = Route.useLoaderData()

  const winner = candidates79.find((c) => c.isElected)!

  return (
    <>
      <TopVotesChart candidates={candidates79} />
      <WinningMargin
        candidates={candidates79}
        percentile={constituencyPercentiles.get(constituencyKey)}
      />
      <HistoricalContext />
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
      <Candidacies candidates79={candidates79} candidates82={candidates82} />
      <PRContrast
        parties={parties79}
        fptpWinner={{ partyId: winner.partyId, partyName: winner.partyName }}
      />
    </>
  )
}
